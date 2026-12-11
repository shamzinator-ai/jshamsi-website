"""Send an aggregate portfolio analytics digest for the previous UK calendar day."""
import argparse
import json
import os
import re
import smtplib
import ssl
from datetime import datetime, time, timedelta
from email.message import EmailMessage
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

PROJECT = "prj_O6ON51oVBdP1KjozCpK2bcOCmaCL"
TEAM = "team_AN6WL9jg3eFAOsVrFRXLAtts"
INBOX = "jamesshamsi@gmail.com"
DASHBOARD = "https://vercel.com/shamsis-projects-39c34b26/jshamsi-website-docs/analytics"
UK = ZoneInfo("Europe/London")


def query(resource, start, end, **options):
    params = {"projectId": PROJECT, "teamId": TEAM, "since": start.isoformat(),
              "until": end.isoformat(), **options}
    url = "https://api.vercel.com/v1/query/web-analytics/" + resource + "?" + urlencode(params, doseq=True)
    request = Request(url, headers={"Authorization": "Bearer " + os.environ["PORTFOLIO_VERCEL_TOKEN"]})
    try:
        with urlopen(request, timeout=25) as response:
            return json.load(response)["data"]
    except HTTPError as error:
        try:
            code = json.load(error).get("error", {}).get("code", "")
        except ValueError:
            code = ""
        code = code if re.fullmatch(r"[a-zA-Z0-9_]{1,50}", str(code)) else "unknown"
        raise RuntimeError(f"Vercel analytics {resource} returned HTTP {error.code} ({code}).") from None


def breakdown(rows, dimension, metric, property_name=None):
    scored = []
    for row in rows:
        label = row.get(dimension)
        if property_name and not label:
            details = row.get("eventData")
            if isinstance(details, str):
                try:
                    parsed = json.loads(details)
                    label = parsed.get(property_name) if isinstance(parsed, dict) else details
                except ValueError:
                    label = details
            elif isinstance(details, dict):
                label = details.get(property_name)
        count = row.get(metric, 0)
        if label and isinstance(count, (int, float)) and count > 0:
            label = " ".join(str(label).split())[:170]
            scored.append((count, label))
    scored.sort(reverse=True)
    return "\n".join(f"  {label}: {count:,}" for count, label in scored[:10]) or "  No data recorded."


def smtp_connection():
    client = smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=25, context=ssl.create_default_context())
    try:
        client.login(INBOX, os.environ["PORTFOLIO_GMAIL_APP_PASSWORD"])
    except Exception:
        client.close()
        raise
    return client


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Verify analytics and Gmail without sending")
    args = parser.parse_args()
    now = datetime.now(UK)
    today = now.date()
    # The manual check can exercise today's newly recorded events.
    report_date = today if args.dry_run else today - timedelta(days=1)
    start = datetime.combine(report_date, time.min, UK)
    end = now if args.dry_run else datetime.combine(today, time.min, UK) - timedelta(milliseconds=1)
    if args.dry_run:
        project_url = f"https://api.vercel.com/v9/projects/{PROJECT}?teamId={TEAM}"
        request = Request(project_url, headers={"Authorization": "Bearer " + os.environ["PORTFOLIO_VERCEL_TOKEN"]})
        try:
            with urlopen(request, timeout=25) as response:
                if json.load(response).get("id") != PROJECT:
                    raise RuntimeError("Vercel returned a different project.")
            print("Portfolio project access verified.")
        except HTTPError as error:
            raise RuntimeError(f"Vercel rejected project access with HTTP {error.code}.") from None
        with smtp_connection():
            print("Gmail authentication verified without sending.")
    counts = query("visits/count", start, end)
    visitors = counts["visitors"]
    pageviews = counts["pageviews"]

    if not isinstance(visitors, int) or visitors < 0:
        raise RuntimeError("Vercel returned an unexpected visitor count.")
    if visitors == 0:
        print("No visitors. No email sent.")
        return

    countries = query("visits/aggregate", start, end, by="country")
    pages = query("visits/aggregate", start, end, by="requestPath")
    clicks = query("events/aggregate", start, end, by="eventData/target",
                   filter="eventName eq 'Link click'")
    times = query("events/aggregate", start, end, by="eventData/time",
                  filter="eventName eq 'Page engagement'")
    scroll = query("events/aggregate", start, end, by="eventData/scroll",
                   filter="eventName eq 'Page engagement'")

    message = EmailMessage()
    message["From"] = INBOX
    message["To"] = INBOX
    message["Subject"] = f"jshamsi.com traffic for {report_date:%d %b %Y}"
    message.set_content("\n\n".join([
        f"jshamsi.com | {report_date:%d %B %Y} | UK time",
        f"Unique visitors: {visitors:,}\nPage views: {pageviews:,}",
        "Visitor countries\n" + breakdown(countries, "country", "visitors"),
        "Top pages by views\n" + breakdown(pages, "requestPath", "pageviews"),
        "Tracked link clicks\n" + breakdown(clicks, "eventData/target", "count", "target"),
        "Time in view\n" + breakdown(times, "eventData/time", "count", "time"),
        "Scroll depth\n" + breakdown(scroll, "eventData/scroll", "count", "scroll"),
        "Private analytics dashboard\n" + DASHBOARD,
    ]))
    if not args.dry_run:
        with smtp_connection() as smtp:
            smtp.send_message(message)
    print("Vercel and Gmail authentication verified. No email sent." if args.dry_run else "Traffic email sent.")


if __name__ == "__main__":
    main()
