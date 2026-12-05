<?php
/**
 * Plugin Name:       UserSpy Analytics
 * Plugin URI:        https://www.userspy.app/en/wordpress-joomla-plugin/?utm_source=wordpress&utm_medium=plugin&utm_campaign=userspy-analytics
 * Description:       Connects your website to the UserSpy web analytics service: visitors, pages, sources, heatmaps and more. Requires a UserSpy account (free plan available).
 * Version:           1.4.1
 * Requires at least: 5.3
 * Requires PHP:      7.4
 * Author:            UserSpy
 * Author URI:        https://www.userspy.app/?utm_source=wordpress&utm_medium=plugin&utm_campaign=userspy-analytics
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       userspy-analytics
 */

defined('ABSPATH') || exit;

const USERSPY_HOST = 'https://www.userspy.app';
require_once __DIR__ . '/includes/proxy.php';

function userspy_t($de, $en)
{
    return strpos(get_user_locale(), 'de') === 0 ? $de : $en;
}

/* Nothing is sent to UserSpy before the site owner has entered a code AND explicitly agreed. */
function userspy_get_code()
{
    if (get_option('userspy_consent', '0') !== '1') return null;
    return userspy_parse_code((string) get_option('userspy_code', ''));
}

function userspy_endpoint()
{
    return add_query_arg('action', 'userspy_t', admin_url('admin-ajax.php'));
}

add_action('wp_ajax_userspy_t', 'userspy_ajax');
add_action('wp_ajax_nopriv_userspy_t', 'userspy_ajax');
function userspy_ajax()
{
    $c = userspy_get_code();
    if (!$c) {
        status_header(404);
        exit;
    }
    userspy_proxy(USERSPY_HOST, $c[1]);
}

/* Heatmap / player: allow framing by www.userspy.app, only for a request with a valid signed view code.
   All other rules of an existing Content-Security-Policy stay in force. */
add_action('send_headers', 'userspy_view_headers', 9999);
function userspy_view_headers()
{
    $c = userspy_get_code();
    if (!$c || !userspy_view_ok($c[1])) return;
    $policies = array();
    foreach (headers_list() as $h) {
        if (stripos($h, 'content-security-policy:') !== 0) continue;
        $p = trim(preg_replace('~(^|;)\s*frame-ancestors[^;]*~i', '', trim(substr($h, 24))), "; \t");
        if ($p !== '') $policies[] = $p;
    }
    header_remove('X-Frame-Options');
    header_remove('Content-Security-Policy');
    foreach ($policies as $p) header('Content-Security-Policy: ' . $p, false);
    header("Content-Security-Policy: frame-ancestors 'self' " . USERSPY_HOST, false);
}

add_action('wp_enqueue_scripts', 'userspy_enqueue', 1);
function userspy_enqueue()
{
    if (!userspy_get_code()) return;
    if (get_option('userspy_exclude_admins', '1') === '1' && current_user_can('edit_posts')) return;
    wp_enqueue_script('userspy', plugins_url('assets/tracker.js', __FILE__), array(), '1.4.1', false);
}
add_filter('script_loader_tag', 'userspy_script_tag', 10, 2);
function userspy_script_tag($tag, $handle)
{
    $c = $handle === 'userspy' ? userspy_get_code() : null;
    if (!$c) return $tag;
    return str_replace('<script ', '<script async data-api="' . esc_url(userspy_endpoint()) . '" data-key="' . esc_attr($c[0]) . '" ', $tag);
}

/* ---------- settings page ---------- */
add_action('admin_menu', function () {
    add_options_page('UserSpy', 'UserSpy', 'manage_options', 'userspy', 'userspy_settings_page');
});

/* "Open dashboard": creates a signed link (valid 10 minutes) on click and opens it in UserSpy */
add_action('admin_post_userspy_dashboard', 'userspy_open_dashboard');
function userspy_open_dashboard()
{
    if (!current_user_can('manage_options')) wp_die('', '', array('response' => 403));
    check_admin_referer('userspy_dashboard');
    $c = userspy_get_code();
    $url = $c ? userspy_embed_url(USERSPY_HOST, $c[0], $c[1], (string) wp_parse_url(home_url(), PHP_URL_HOST), get_user_locale())
        : admin_url('options-general.php?page=userspy');
    nocache_headers();
    wp_redirect($url); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- fixed service address
    exit;
}
add_action('admin_init', function () {
    register_setting('userspy', 'userspy_code', array('type' => 'string', 'sanitize_callback' => function ($v) {
        $v = sanitize_text_field((string) $v);
        if ($v !== '' && !userspy_parse_code($v)) {
            add_settings_error('userspy_code', 'bad', userspy_t('Der Verbindungscode ist ungültig. Bitte genau so kopieren, wie er in UserSpy unter „Code-Schnipsel“ steht.', 'The connection code is invalid. Copy it exactly as shown in UserSpy under “Tracking snippet”.'));
            return get_option('userspy_code', '');
        }
        return $v;
    }));
    register_setting('userspy', 'userspy_consent', array('type' => 'string', 'sanitize_callback' => function ($v) { return $v ? '1' : '0'; }));
    register_setting('userspy', 'userspy_exclude_admins', array('type' => 'string', 'sanitize_callback' => function ($v) { return $v ? '1' : '0'; }));
});
add_filter('plugin_action_links_' . plugin_basename(__FILE__), function ($links) {
    array_unshift($links, '<a href="' . esc_url(admin_url('options-general.php?page=userspy')) . '">' . esc_html(userspy_t('Einstellungen', 'Settings')) . '</a>');
    return $links;
});
function userspy_settings_page()
{
    if (!current_user_can('manage_options')) return;
    $c = userspy_get_code();
    $saved = (bool) userspy_parse_code((string) get_option('userspy_code', ''));
    $ok = null;
    if ($c) {
        $r = wp_remote_get(USERSPY_HOST . '/robots.txt', array('timeout' => 5));
        $ok = !is_wp_error($r) && wp_remote_retrieve_response_code($r) === 200;
    }
    ?>
    <div class="wrap">
        <h1>UserSpy Analytics</h1>
        <?php settings_errors('userspy_code'); ?>
        <?php if ($c && $ok): ?>
            <div class="notice notice-success inline"><p>✅ <?php echo esc_html(userspy_t('Verbunden. Deine Besucher erscheinen jetzt in UserSpy – meist innerhalb von Sekunden.', 'Connected. Your visitors now show up in UserSpy – usually within seconds.')); ?></p></div>
        <?php elseif ($c): ?>
            <div class="notice notice-error inline"><p><?php echo esc_html(userspy_t('Der Code ist gespeichert, aber dein Server erreicht www.userspy.app gerade nicht. Bitte später erneut prüfen oder den Hoster nach ausgehenden Verbindungen fragen.', 'The code is saved, but your server cannot reach www.userspy.app right now. Check again later or ask your host about outgoing connections.')); ?></p></div>
        <?php elseif ($saved): ?>
            <div class="notice notice-warning inline"><p><?php echo esc_html(userspy_t('Nicht aktiv: Bitte der Datenübertragung zustimmen.', 'Not active: please agree to the data transfer.')); ?></p></div>
        <?php endif; ?>
        <?php if ($c): ?>
            <p><a class="button" target="_blank" rel="noopener noreferrer" href="<?php echo esc_url(wp_nonce_url(admin_url('admin-post.php?action=userspy_dashboard'), 'userspy_dashboard')); ?>"><?php echo esc_html(userspy_t('UserSpy-Dashboard öffnen', 'Open UserSpy dashboard')); ?></a></p>
        <?php endif; ?>
        <ol style="font-size:14px;line-height:1.7">
            <li><?php echo wp_kses_post(userspy_t('In UserSpy unter <b>Code-Schnipsel</b> den <b>Verbindungscode</b> kopieren.', 'In UserSpy, copy the <b>connection code</b> under <b>Tracking snippet</b>.')); ?></li>
            <li><?php echo esc_html(userspy_t('Hier einfügen und speichern. Mehr ist nicht zu tun.', 'Paste it here and save. Nothing else to do.')); ?></li>
        </ol>
        <form method="post" action="options.php">
            <?php settings_fields('userspy'); ?>
            <table class="form-table" role="presentation">
                <tr><th scope="row"><label for="userspy_code"><?php echo esc_html(userspy_t('Verbindungscode', 'Connection code')); ?></label></th>
                    <td><input name="userspy_code" id="userspy_code" type="text" class="large-text code" value="<?php echo esc_attr(get_option('userspy_code', '')); ?>" placeholder="abcd1234efgh5678-0123456789abcdef0123456789abcdef" autocomplete="off"></td></tr>
                <tr><th scope="row"><?php echo esc_html(userspy_t('Zustimmung', 'Consent')); ?></th>
                    <td><label><input name="userspy_consent" type="checkbox" value="1" <?php checked(get_option('userspy_consent', '0'), '1'); ?>> <?php echo esc_html(userspy_t('Ich bin einverstanden, dass Besuchsdaten dieser Website (u. a. IP-Adresse, Browser, Seitenaufrufe, Klicks) an www.userspy.app übertragen werden.', 'I agree that visit data of this website (including IP address, browser, page views, clicks) is sent to www.userspy.app.')); ?></label>
                    <p class="description"><a href="https://www.userspy.app/agb.php?utm_source=wordpress&amp;utm_medium=plugin&amp;utm_campaign=userspy-analytics" target="_blank" rel="noopener noreferrer"><?php echo esc_html(userspy_t('AGB', 'Terms')); ?></a> · <a href="https://www.userspy.app/datenschutz.php?utm_source=wordpress&amp;utm_medium=plugin&amp;utm_campaign=userspy-analytics" target="_blank" rel="noopener noreferrer"><?php echo esc_html(userspy_t('Datenschutz', 'Privacy policy')); ?></a></p></td></tr>
                <tr><th scope="row"><?php echo esc_html(userspy_t('Eigene Besuche', 'Own visits')); ?></th>
                    <td><label><input name="userspy_exclude_admins" type="checkbox" value="1" <?php checked(get_option('userspy_exclude_admins', '1'), '1'); ?>> <?php echo esc_html(userspy_t('Eingeloggte Redakteure und Admins nicht zählen', 'Do not count logged-in editors and admins')); ?></label></td></tr>
            </table>
            <?php submit_button(userspy_t('Speichern', 'Save')); ?>
        </form>
        <p class="description"><?php echo esc_html(userspy_t('Der Tracker wird über deine eigene Domain ausgeliefert und lädt asynchron. Bei Einwilligung im Cookie-Banner: userspy(\'consent\', true) aufrufen.', 'The tracker is loaded from your own domain and loads async. On cookie-banner consent call userspy(\'consent\', true).')); ?></p>
    </div>
    <?php
}
