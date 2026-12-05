<?php
defined('WP_UNINSTALL_PLUGIN') || exit;
delete_option('userspy_code');
delete_option('userspy_consent');
delete_option('userspy_exclude_admins');
