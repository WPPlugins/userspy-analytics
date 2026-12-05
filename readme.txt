=== UserSpy Analytics ===
Contributors: stroedler1
Tags: analytics, statistics, heatmap, session recording, privacy
Requires at least: 5.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.4.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Connects your website to the UserSpy web analytics service: visitors, pages, sources, heatmaps and more.

== Description ==

UserSpy shows how many people visit your website, where they come from, where they click and where they leave - in one dashboard, hosted in Germany. The tracker is part of the plugin and loads asynchronously.

These are features of the UserSpy service. Which of them you can use depends on your UserSpy plan:

= Included in the free plan =

* Visitors, page views, sources, countries, cities, devices and activity by hour
* Real-time view and live map
* Session recordings without page content or typed text (limited number on the free plan)
* Three privacy modes per website, including one without cookies and without storing IP addresses

= From Starter =

* Heatmaps with clicks and scroll depth, rage clicks and dead clicks
* Search terms and positions from Google Search Console and Bing
* Events such as forms, phone, e-mail, outbound links and downloads
* Funnels that show where visitors drop off

= From Plus =

* On-site surveys: Net Promoter Score, stars, multiple choice and free text

= From Pro =

* Insights: findings and AI analysis of your numbers
* White label with your own logo, name and colour

= Business =

* UX score with JavaScript errors and Core Web Vitals
* Form analytics field by field
* Visitor paths and segments
* Revenue per search term
* SEO centre with site audit

The free plan includes 500 page views per month, 1 website and 30 days of data. Paid plans raise these limits and add team and client access. You need a UserSpy account; a permanently free plan is available. The plugin itself has no locked functions.

== External services ==

This plugin connects to the UserSpy web analytics service at https://www.userspy.app/en/?utm_source=wordpress&utm_medium=directory&utm_campaign=userspy-analytics . Nothing is sent before you have entered a connection code and agreed on the settings page.

* Connection test: when you open the settings page, your server requests https://www.userspy.app/robots.txt. Like any request made by WordPress, it includes your site address in the user agent.
* Visit data: when a visitor opens or uses a page, your server relays to https://www.userspy.app/c the page address and title, referrer, visitor IP address, browser identification, screen size, time, clicks, scrolling, performance values and, if enabled in your UserSpy account, pointer recordings and survey answers.
* Dashboard: when you click "Open UserSpy dashboard", a signed link with your tracking key and domain opens on www.userspy.app.

Terms: https://www.userspy.app/agb.php?utm_source=wordpress&utm_medium=directory&utm_campaign=userspy-analytics
Privacy policy: https://www.userspy.app/datenschutz.php?utm_source=wordpress&utm_medium=directory&utm_campaign=userspy-analytics

You are responsible for informing your visitors and for obtaining consent where the law requires it.

== Installation ==

1. Install and activate the plugin.
2. Create an account on https://www.userspy.app/en/?utm_source=wordpress&utm_medium=directory&utm_campaign=userspy-analytics and copy your connection code under "Tracking snippet".
3. Settings > UserSpy: paste the code, agree to the data transfer, save.

== Frequently Asked Questions ==

= Does it work with my cookie banner? =

Yes. On consent, call userspy('consent', true) or dispatch the event userspy:consent.

= What happens when I uninstall the plugin? =

Its settings are removed from WordPress. Data in your UserSpy account stays until you delete it there.

== Screenshots ==

1. Overview in UserSpy
2. Heatmap
3. Search ranking
4. Real-time view
5. Funnel
6. On-site survey
7. Insights
8. SEO centre

== Changelog ==

= 1.4.1 =

* Agreement on the settings page is always required, also after an update.
* Tracker messages are validated and sanitized before they are relayed.

= 1.4.0 =

* Explicit consent before data is sent.
* The tracker script is part of the plugin.
* Uses the WordPress HTTP API and script loading.
* The dashboard opens in a new tab.
* Existing Content-Security-Policy rules are kept.
