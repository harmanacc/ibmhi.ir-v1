<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="<?= esc_url(get_template_directory_uri().'/logo.png') ?>">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#main">پرش به محتوا</a>
<header class="mast">
<div class="wrap bar">
<?php imazh_brand(); ?>
<nav id="menu-main" class="mainNav" aria-label="فهرست اصلی">
<?php wp_nav_menu(['theme_location'=>'primary','container'=>false,'menu_class'=>'links','fallback_cb'=>false]); ?>
</nav>
<div class="tools">
<button type="button" aria-label="جستجو" data-search><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="10.5" cy="10.5" rx="7.5" ry="7.5"/><path d="m16 16 5 5" stroke-linecap="round"/></svg></button>
<a href="tel:09108101915" class="phone"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h3l2 5-2 2q2 5 7 7l2-2 5 2v3q0 2-3 1C10 20 4 14 3 6Q2 3 4 3ZM14 3q6 1 7 7m-7-3q2 .5 3 3"/></svg><bdi dir="ltr">۰۹۱۰ ۸۱۰ ۱۹۱۵</bdi></a>
<?php if(function_exists('WC') && WC()->cart && WC()->cart->get_cart_contents_count()): ?>
<a class="bag" aria-label="سبد خرید" href="<?= esc_url(wc_get_cart_url()) ?>"><svg width="22" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 7h14l2 14H3zM8 10V6a4 4 0 018 0v4"/></svg><?= (int)WC()->cart->get_cart_contents_count() ?></a>
<?php endif; ?>
<button type="button" class="toggleNav" aria-expanded="false" aria-controls="menu-main" aria-label="فهرست"><svg width="24" height="24" stroke="currentColor" stroke-width="1.6"><path d="M2 8h20M2 16h14"/></svg></button>
</div></div>
<dialog id="search-modal"><button aria-label="بستن" type="button">×</button>
<form method="get" role="search" action="<?= esc_url(home_url('/')) ?>"><label for="find">جستجو در ایماژ</label><input id="find" name="s" type="search" required autofocus placeholder="موضوع یا نام دوره"><button type="submit" class="btn">جستجو</button></form>
</dialog>
</header><main id="main">
