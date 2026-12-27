<?php
defined('ABSPATH')||exit;

function imazh_jacket($product){
    $image=$product->get_image_id();
    $url=wp_get_attachment_image_url($image,'full');
    ?>
    <div class="bookScene">
        <?php imazh_trace(); ?>
        <a class="jacket" href="<?= esc_url(is_product()?$url:$product->get_permalink()) ?>" <?= is_product()?'data-enlarge':'' ?> aria-label="<?= is_product()?'بزرگ‌نمایی جلد':'مشاهده کتاب' ?>">
            <?= wp_get_attachment_image($image,'large',false,['loading'=>'eager','fetchpriority'=>'high','alt'=>$product->get_name()]) ?>
        </a>
        <?php if(is_product()): ?><span>برای بزرگ‌نمایی، جلد را انتخاب کنید</span><?php endif; ?>
    </div>
    <?php
}
add_action('wp',function(){
    if(!function_exists('is_product'))return;
    if(is_shop() && (int)$GLOBALS['wp_query']->found_posts===1 && get_queried_object_id()===imazh_id(1) && (int)($GLOBALS['wp_query']->posts[0]->ID??0)===imazh_id(58)){
        add_filter('body_class',static fn($classes)=>array_merge($classes,['oneBook']));
        remove_action('woocommerce_before_shop_loop_item_title','woocommerce_template_loop_product_thumbnail',10);
        remove_action('woocommerce_after_shop_loop_item','woocommerce_template_loop_add_to_cart',10);
        add_action('woocommerce_before_shop_loop_item',function(){global $product;imazh_jacket($product);echo '<div class="bookInfo"><small>کتاب‌های علوم شناختی</small>';},5);
        add_action('woocommerce_after_shop_loop_item',function(){global $product;echo '<p>'.esc_html($product->get_short_description()).'</p><a class="btn" href="'.esc_url($product->get_permalink()).'">مشاهده و خرید کتاب</a></div>';},15);
    }
    if(!is_product()||get_queried_object_id()!==imazh_id(58))return;
    add_filter('body_class',static fn($classes)=>array_merge($classes,['bookPage']));
    remove_action('woocommerce_before_single_product_summary','woocommerce_show_product_images',20);
    add_action('woocommerce_before_single_product_summary',function(){global $product; imazh_jacket($product);},20);
    remove_action('woocommerce_single_product_summary','woocommerce_template_single_meta',40);
    remove_action('woocommerce_single_product_summary','woocommerce_template_single_price',10);
    add_action('woocommerce_single_product_summary','woocommerce_template_single_price',25);
    add_action('woocommerce_single_product_summary',function(){
        echo '<a class="shelf" href="'.esc_url(wc_get_page_permalink('shop')).'">فروشگاه ایماژ</a>　/　کتاب';
    },3);
    add_filter('woocommerce_short_description',function($text){
        $parts=preg_split('/\s*[:：]\s*/u',wp_strip_all_tags($text),2);
        return '<p>'.esc_html($parts[1]??$parts[0]).'</p>';
    });
    add_filter('woocommerce_product_tabs',function($tabs){
        if(isset($tabs['description']))$tabs['description']['title']='درباره کتاب';
        return $tabs;
    },30);
    add_filter('woocommerce_product_description_heading','__return_empty_string');
});
add_filter('woocommerce_get_price_html',function($html){
    if(is_admin())return $html;
    return preg_replace_callback('/(<bdi>)([0-9,.]+)/',static fn($m)=>$m[1].imazh_digits(str_replace(',','٬',$m[2])),$html);
});
