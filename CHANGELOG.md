# Changelog

## 1.15.1

- Fix cut-off Y axis labels on the Performance charts – on Battery, Termination and Hang the numbers and units didn't fit the axis; the axis now widens to fit its labels, and each chart shows its unit once, under its title (thanks @Gregorian-st)
- Fix missing lines on Performance charts with more than one metric – the metrics shared line keys, so only the last one was drawn while the legend listed them all; each metric now has its own lines, colour and legend entries, named by metric, with p50 solid and p90 dashed

## 1.15.0

- New app icon for macOS 26 and later, made in Icon Composer – it follows your Mac's icon style: light, dark, tinted or clear. On older macOS versions it looks as before

## 1.14.3

- Fix charts going blank at some window widths – "Installations and deletions", "Analytics opt-in" and "Web preview engagement" drew their side-by-side bars a fraction of a pixel wide when the window was a certain size; the gap between bars now scales with the chart, so the bars stay visible (thanks @Gregorian-st)
- Show every App Store source – "App referrer", "App Clip" and "Institutional purchase" were missing from the discovery sources legend (App referrer showed as an unlabelled black slice) and left out of "Total downloads by source"; all seven sources Apple reports are now counted, labelled and coloured (thanks @Gregorian-st)
- Fix top territories and discovery sources ignoring the period in the MCP `get_insights` tool – they added up all fetched history, so they didn't change between week, month and quarter and could exceed the period's downloads and revenue; they now cover the requested period, and the discovery sources chart follows the selected date range too (thanks @Gregorian-st)
- Re-read analytics history once after updating, so days fetched before 1.14.3 also get the new sources and per-territory revenue

## 1.14.2

- Fix the app list not updating after switching or adding a team – the sidebar kept showing the previous team's apps until you visited Settings and came back; it now refreshes immediately (thanks @trszdev)

## 1.14.1

- Fix analytics silently losing history on high-volume accounts – report instances with roughly 100k+ rows (typically the historical snapshot carrying an app's full history) hit an engine argument limit and were skipped with only a console warning, so charts started weeks ago instead of at launch; all rows are now ingested (thanks @yaaayaaa)

## 1.14.0

- Refresh the AI model lists for every provider – Anthropic (Claude Sonnet 5, Opus 4.8), OpenAI (GPT-5.6 Sol/Terra/Luna), Google (Gemini 3.1 Pro, 3.6 Flash, 3.5 Flash-Lite), xAI (Grok 4.5, 4.3), and DeepSeek (V4 Flash, V4 Pro – the old aliases retire on 24 July 2026)
- Keep previously selected models working – a saved model that is no longer in the picker still runs and stays selectable in Settings until you switch, and sampling parameters are automatically omitted for models that reject them (new Claude and GPT models), preventing failed requests
- Fix screenshot translation – the underlying image model was discontinued by Google; translation now uses its replacement, Gemini 3 Pro Image
- Remove the broken Grok 4.1 option – the ID was never a valid xAI API model
- The app is now MIT-licensed (previously AGPL-3.0) and has contribution guidelines (CONTRIBUTING.md)
- Drop Mac App Store build support – Itsyconnect is distributed as a signed and notarized DMG only, which simplifies the build and removes MAS-only code paths

## 1.13.0

- Add internationalization – the app is now available in English, Simplified Chinese, French, German, and Russian; it follows your macOS language automatically or can be set explicitly in Settings → Appearance (thanks @kaiser143 for the groundwork)
- Localize dates everywhere – dates, month names, and chart range labels now follow the app language instead of always showing English formatting
- Localize connection errors structurally – server errors are translated via error codes instead of matching message text, so they stay translated as messages evolve
- Fix a brief English flash on every launch for non-English systems set to follow the system language
- Fix the language picker not updating when switching between options that resolve to the same language
- Fix "Copied what's new to 1 locales" – singular and plural forms are now correct
- Restore the HTTP status code in TestFlight fetch error messages (e.g. "Failed to fetch group (404)")
- Restore the prefilled team name in the setup wizard and the correct "Test connection" label on the first-ever connection test
- Fix saved analytics ranges and review filters flashing their default values for a frame when navigating between pages

## 1.12.1

- Fix the refresh button not spinning on the portfolio page while a refresh is in progress, and ensure it shows the freshly fetched data when done

## 1.12.0

- Fix gaps in analytics charts – read every report instance (including the historical snapshot's, which was previously discarded when it shared a date with the ongoing report) and automatically re-fetch to fill gaps that appear after downtime, retrying sooner when a fetch fails and Apple may recover
- Accumulate analytics across refreshes – fetched analytics data is now merged into a durable cache by date instead of overwritten, so historic data Apple intermittently stops returning is never erased, restarts reuse what was already downloaded, and refreshes only pull recent data
- Portfolio: replace the "Proceeds last 7 days" box with "Proceeds in selected range" so it follows the chart's date range, and make the chart legend clickable to hide apps – hidden apps drop out of the chart and all KPI totals update automatically
- Add Review center – one aggregated feed of unseen reviews from every app and platform, with reply, translate, and appeal in place and filters for app, platform, rating, territory, and date; mark reviews seen to clear them (or "Mark all as seen"), mark them unseen again from an app's reviews list, and track the unseen count in the sidebar
- Fix app details showing no name or subtitle and new version submission failing with "name and privacy missing" after Apple removed the `kidsAgeBand` field from the App Store Connect app info API
- Add Google Translate fallback for review translation when no AI provider is configured, so the Translate button works without setting up AI (thanks @ViscousPot)
- Add a "None (off)" option to the AI provider setting so AI can be turned off without leaving stale provider settings (thanks @ViscousPot)
- Allow selecting and copying review text – review title, body, and developer response are now selectable (thanks @ViscousPot)

## 1.11.0

- Add AI guidance – give the AI standing instructions for tone, style, and voice, set separately for translations and for review replies, remembered and applied to every related AI action
- Pick target languages before translating – "Translate to all languages" now opens a configure step so you choose the languages and start explicitly, instead of translating everything immediately
- Choose which fields to translate to all languages – Keywords are off by default when a language already has keywords, so carefully tuned per-language ASO isn't overwritten
- Handle over-long translations – when a translation exceeds an App Store character limit the AI tries once to shorten it to fit; if it's still too long it's shown in full and flagged rather than silently cut off
- Fix the export compliance ("Declare no encryption") action not appearing for builds in apps that also use an external testing group

## 1.10.0

- Itsyconnect is now completely free – unlimited apps and developer accounts for everyone, with no Pro upgrade or purchase

## 1.9.0

- Fix reviews page showing all platforms on app switch via cmd-X
- Add retry icon next to each language and field in bulk translation dialogs so failed translations can be re-run without closing the dialog
- Add timeline markers for annotating events like price changes, promotions, or features – markers show as vertical lines on every time-series chart for the app; manage them from the Markers button on the app overview and analytics pages

## 1.8.6

- Auto-detect and recreate stale analytics snapshots – when Apple expires historical report instances, the app now deletes the dead snapshot request and creates a fresh one to recover the data
- Auto-recover from stale analytics report IDs – expired report requests and report IDs are invalidated on 404 and re-resolved within the same sync cycle instead of requiring a restart
- Fix duplicate data point at the end of charts caused by UTC/local timezone mismatch in date gap-filling

## 1.8.5

- Fix reviews platform picker showing wrong platform on first visit
- Fix review insights not filtering by selected platform
- Fix unread reviews badge not respecting selected platform

## 1.8.4

- Fix proceeds chart not autofilling zero for days with no data while excluding today (data not yet available)

## 1.8.3

- Add platform picker to reviews page – filter reviews by iOS, macOS, tvOS, or visionOS with persistent selection
- Fix mobile footer pushed below visible area by browser chrome
- Fix proceeds chart skipping days with no transactions instead of showing zero

## 1.8.2

- Fix "what's new" field appearing on first-ever version for a new platform, causing ASC save errors
- Fix TestFlight build "what's new" save failing on new builds with no existing localization
- Fix crash on TestFlight beta app info page when editing fields on a new platform with no localizations
- Fix update check failing with "Command disabled" when triggered while an auto-check is already running

## 1.8.1

- Add `get_insights` MCP tool – ask your AI assistant how your app is doing (reviews, analytics, stability, overview)
- Improve mobile experience for self-hosted version – sidebar navigation, scrollable settings tabs, chart layout fixes
- Allow editing text fields on versions waiting for review

## 1.8.0

- Add diff mode – accumulate changes locally and review a full diff before pushing to App Store Connect
- Allow editing text fields on versions waiting for review

## 1.7.0

- Add MCP server – manage your app listings from AI coding tools (Claude Code, Codex, Cursor, OpenCode)
- Add self-hosting with Docker – run Itsyconnect as a web app on your local network or server
- Add magic wand button on app name field in app details (translate, copy, improve)
- Only save changed locales instead of all locales on store listing and app details
- Fix duplicate "Toggle full screen" item in the View menu on macOS
- Fix portfolio "Proceeds yesterday" KPI showing inflated total when apps have different latest data dates
- Fix app details allowing locale add/delete when version is locked
- Fix submitting a new nomination creating a duplicate draft
- Fix ASC rate limit errors when saving many locales at once
- Fix control characters from AI models causing ASC save failures on name and subtitle
- Fix session duration chart showing raw seconds instead of human-readable durations

## 1.6.3

- Fix duplicate "Toggle full screen" item in the View menu on macOS
- Fix portfolio "Proceeds yesterday" KPI showing inflated total when apps have different latest data dates

## 1.6.2

- Add magic wand button to app name field in app details (translate, copy, improve)
- Fix app details allowing locale add/delete when version is locked
- Fix submitting a new nomination creating a duplicate draft
- Fix ASC rate limit errors when saving many locales at once
- Only save changed locales instead of all locales on store listing and app details
- Fix control characters from AI models causing ASC save failures on name and subtitle
- Fix session duration chart showing raw seconds instead of human-readable durations
- Fix all linting and React compiler errors, make lint failures block CI

## 1.6.1

- Add batch screenshot translation – select multiple screenshots and translate or copy them all at once
- Translate and upload screenshots server-side in one step, eliminating slow client round-trips
- Rework add locale dialog
- Fix invisible window on launch with stale nav state
- Fix app_preferences table missing after update
- Fix "copy from version" on what's new copying to all locales
- Fix adding locale failing with 409/500 errors
- Fix remove locale dialog not detecting app details
- Fix locale picker showing stale data after removing a locale
- Fix analytics date range resetting when navigating between pages
- Fix selected locale resetting when navigating to settings and back

## 1.6.0

- Add nominations – browse, edit, AI-powered fill, and submit App Store nominations
- Translate and copy base locale screenshots to other locales using Gemini 3 Pro Image
- Remove redundant screenshots section from add/remove locale dialogs

## 1.5.1

- Add cancel submission button for rejected versions
- Fix screenshot display size labels to match current App Store Connect
- Show all locales on screenshots page instead of only the primary locale
- Fix screenshot refresh not bypassing cache

## 1.5.0

- Fix TestFlight version picker not showing new versions on refresh
- Fix resubmission after App Review rejection – handle UNRESOLVED_ISSUES submissions to avoid ITEM_PART_OF_ANOTHER_SUBMISSION errors
- Rename "Resubmit for review" button to "Update review" to match App Store Connect terminology
- Revamp review insights prompt with three categories (strengths, weaknesses, potential) and stricter rules
- Show version statuses in portfolio app cards – non-live versions display platform, version, and state like App Store Connect
- Add keyboard shortcuts: ⌘P portfolio, ⌘1–9 switch apps, ⌘O overview, ⌘L store listing, ⌘R reviews, ⌘A analytics, ⌘B builds
- Replace native update dialog with in-app banner showing changelog and "Restart to update" button

## 1.4.1

- Show informational banner when analytics reports are first requested – explains the 24–48 hour wait and displays elapsed time since the request was initiated

## 1.4.0

- Add AI-powered analytics insights – highlights trends, anomalies, and actionable opportunities from App Store Connect metrics
- Unify insights panel across reviews and analytics pages with shared sidebar and magic wand button
- Add AI-powered review insights panel – analyses customer reviews to extract strengths and weaknesses, updates incrementally when new reviews arrive
- Add unread reviews indicator on the Reviews sidebar item
- Fix app overview KPI cards to show all-time totals instead of last 30 days
- Add date range picker to downloads and proceeds charts on app overview
- Persist date range selection across page navigation and app restarts

## 1.3.1

- Fix "Fix all issues" button showing on storefronts tab when only untapped locales exist – the AI dialog cannot fix missing locales

## 1.3.0

- Add locale dialog – translates all fields from the primary locale, generates keywords with forbidden-word rules, and creates localizations across store listing and app details in one step
- Remove locale dialog – choose which sections (store listing, app details, screenshots) to delete from, with immediate ASC deletion
- Refresh button on the store listing page now reloads localizations from App Store Connect
- Fix AI keyword generation including subtitle words as keywords – forbidden words now use the translated subtitle
- Fix keywords save deleting unchanged localizations – only changed locales are sent to the sync endpoint
- Fix App Store Connect 409 duplicate errors on locale creation – automatically falls back to updating the existing localization
- Extract shared keyword forbidden-word utilities to eliminate duplicated logic across store listing, keyword insights, and AI dialogs
- Add keywords insights page with per-locale keyword analysis, cross-locale duplicate detection, and storefront view
- Add "Fix all issues" bulk AI keyword optimisation across all locales
- Add per-locale "Fix issues" AI keyword improvement that removes name/subtitle overlaps and cross-locale duplicates
- Add keyword tips in store listing showing empty or underused keyword budget
- AI keyword prompts now include app title, subtitle, and description for better suggestions
- Primary locale keywords are treated as master – cross-locale duplicates are flagged and fixed in secondary locales only
- Exchangeable locale fallback for storefronts (e.g. en-US serves en-CA when no en-CA localisation exists)
- Add platform and version picker to keywords insights page – same picker as store listing with read-only banner for non-editable versions

## 1.2.3

- Fix build not showing in store listing after cancelling a submission – fall back to version build data when the build isn't in the TestFlight builds list
- Fix AI translation appending spurious keywords to translated descriptions – keyword-specific prompt rules are now only included when translating the keywords field

## 1.2.2

- Add app picker after setup – choose which app to manage when you have multiple apps
- Add copyright field to the store listing page
- Expand submission checklist with screenshots, app name, support URL, privacy policy, and copyright checks
- Surface associated errors from App Store Connect when submission fails – show the actual reasons (missing metadata, screenshots, etc.) instead of a generic error
- Fix review submission cleanup – reuse existing draft submissions instead of failing to delete them
- Fix app details refresh – the refresh button now reloads app info and localizations from App Store Connect
- Invalidate app info caches on global refresh

## 1.2.1

- Add demo mode – "Explore with sample data" on the setup screen lets you browse the full dashboard with three fictional apps, no credentials required
- Add Tab/Shift+Tab navigation between text inputs on store listing, app details, app review, and TestFlight info pages
- Retry on transient App Store Connect server errors (500) with exponential backoff
- Fix analytics not loading for accounts that never opened App Store Connect analytics on the web – automatically create report requests when none exist
- Fix proceeds chart and date picker disappearing when selected range has no data
- Fix AI status not updating after configuring a provider without restarting the app
- Fix "what's new" field causing sync errors on the first-ever app version – hide the field and submission checklist item when no version has been distributed yet

## 1.1.0

- Add Mac App Store build support with StoreKit in-app purchase
- Add local AI server support (LM Studio and OpenAI-compatible servers)
- Add file-based logging with automatic rotation and diagnostics export via Help menu

## 1.0.0

- Initial release
