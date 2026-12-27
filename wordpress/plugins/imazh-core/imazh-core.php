<?php
/**
 * Plugin Name: خدمات و مدیریت ایماژ
 * Description: مدیریت درخواست‌های مشاوره، فهرست همکاران، ویدیو و علاقه‌مندی‌های فروشگاه
 * Version: 1.0.0
 * Requires PHP: 8.1
 * License: GPL v2 or later
 */
defined('ABSPATH')||exit;
add_action('before_woocommerce_init',static function(){
    if(class_exists(Automattic\WooCommerce\Utilities\FeaturesUtil::class))
        Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables',__FILE__,true);
});
add_filter('woocommerce_currencies',function($currencies){
    $currencies['IRT']='تومان ایران';
    return $currencies;
});
add_filter('woocommerce_currency_symbol',static fn($symbol,$currency)=>$currency==='IRT'?'تومان':$symbol,10,2);
add_action('init',function(){
    register_post_type('imazh_request',[
        'labels'=>['name'=>'درخواست‌های مشاوره','singular_name'=>'درخواست مشاوره','edit_item'=>'پیگیری درخواست','all_items'=>'همه درخواست‌ها'],
        'public'=>false,'show_ui'=>true,'show_in_rest'=>false,'exclude_from_search'=>true,
        'menu_icon'=>'dashicons-email-alt','supports'=>['title','editor'],
        'capabilities'=>array_fill_keys(['edit_post','read_post','delete_post','edit_posts','edit_others_posts','publish_posts','read_private_posts','delete_posts','delete_private_posts','delete_published_posts','delete_others_posts','edit_private_posts','edit_published_posts'],'manage_options')+['create_posts'=>'do_not_allow']
    ]);
});
add_shortcode('imazh_aparat',static function($attrs){
    $id=$attrs['id']??'';
    if(!preg_match('/^[a-zA-Z0-9]+$/',$id))return '';
    return '<iframe title="ویدیوی ایماژ" loading="lazy" allowfullscreen src="https://www.aparat.com/video/video/embed/videohash/'.$id.'/vt/frame"></iframe>';
});
add_shortcode('imazh_saved',function(){
    $book=get_option('imazh_routes')[58]??0;
    if(!$book)return '';
    return '<div data-saved hidden>'.do_shortcode('[products ids="'.intval($book).'"]').'</div><p>فهرست شما خالی است. <a class="text" href="'.esc_url(get_permalink($book)).'">مشاهده کتاب</a></p>';
});
add_shortcode('imazh_team',function(){
    $people=get_option('imazh_team',[]);
    $routes=get_option('imazh_routes',[]);
    $profiles=[];
    $norm=static fn($s)=>str_replace([' ','‌'],'',$s);
    foreach([16,17,18,19,20,21,22,27,28] as $i)$profiles[$norm(get_the_title($routes[$i]))]=$routes[$i];
    ob_start(); ?>
    <div class="grid team"><?php foreach($people as [$name,$role,$degree,$img]):
        $id=$profiles[$norm($name)]??0; unset($profiles[$norm($name)]); ?>
        <div><?= wp_get_attachment_image($img,'medium_large') ?><h3><?= esc_html($name) ?></h3><p><?= esc_html($role) ?></p><p><?= esc_html($degree) ?></p>
        <?php if($id): ?><a class="text" href="<?= esc_url(get_permalink($id)) ?>">رزومه</a><?php endif; ?></div>
    <?php endforeach; ?></div>
    <h2>رزومه همکاران</h2><div class="inline"><?php foreach($profiles as $id): ?><a class="text" href="<?= esc_url(get_permalink($id)) ?>"><?= esc_html(get_the_title($id)) ?></a><?php endforeach; ?></div>
    <?php return ob_get_clean();
});
function imazh_topics(){return ['مشاوره','رزرو نوبت','نوروکیدمپ','نوروایماژ','خدمات سازمانی','دوره‌ها','درخواست کاتالوگ','سایر'];}
add_shortcode('imazh_contact',function(){
    ob_start(); ?>
    <div class="split"><div class="stack"><h2>راه‌های ارتباطی</h2>
    <a href="tel:09108101915">مشاوره و نوبت　<bdi>۰۹۱۰۸۱۰۱۹۱۵</bdi></a>
    <a href="tel:02188805278">تلفن و فکس　<bdi>۰۲۱۸۸۸۰۵۲۷۸</bdi></a><a href="mailto:info@ibmhi.ir">info@ibmhi.ir</a>
    <p>تهران، خیابان کریمخان، خیابان ویلا، خیابان کلانتری، پلاک ۶۹</p>
    <a class="text" href="https://maps.google.com/?q=35.713017,51.415815">مسیریابی روی نقشه</a></div>
    <form class="sheet" method="post" id="request" action="<?= esc_url(admin_url('admin-post.php')) ?>">
    <h3>درخواست مشاوره و نوبت</h3><p>برای هماهنگی زمان مشاوره با شما تماس می‌گیریم.</p>
    <?php if(isset($_GET['sent'])): ?><p class="notice" role="status">درخواست ثبت شد. شماره پیگیری <?= absint($_GET['sent']) ?></p><?php endif; ?>
    <?php wp_nonce_field('imazh_request','imazh_verification'); ?>
    <input type="hidden" name="action" value="imazh_contact">
    <label>نام و نام خانوادگی<input name="full_name" required maxlength="100" autocomplete="name"></label>
    <label>شماره همراه<input type="tel" name="phone" dir="ltr" required maxlength="18" autocomplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹"></label>
    <label>موضوع<select name="topic"><?php foreach(imazh_topics() as $topic): ?><option><?= esc_html($topic) ?></option><?php endforeach; ?></select></label>
    <label>توضیحات اختیاری<textarea name="message" maxlength="1500" placeholder="از نوشتن اطلاعات پزشکی خودداری کنید"></textarea></label>
    <button class="btn">ارسال درخواست</button></form></div>
    <?php return ob_get_clean();
});
function imazh_submit(){
    check_admin_referer('imazh_request','imazh_verification');
    $key='imazh_request_'.wp_hash($_SERVER['REMOTE_ADDR']??'');
    $n=(int)get_transient($key);
    if($n>=15)wp_die('کمی بعد دوباره تلاش کنید.','',['response'=>429,'back_link'=>true]);
    set_transient($key,$n+1,600);
    $name=sanitize_text_field(wp_unslash($_POST['full_name']??''));
    $topic=sanitize_text_field(wp_unslash($_POST['topic']??''));
    $message=sanitize_textarea_field(wp_unslash($_POST['message']??''));
    $phone=str_replace([' ','-'],'',strtr(sanitize_text_field($_POST['phone']??''),array_combine(preg_split('//u','۰۱۲۳۴۵۶۷۸۹',-1,PREG_SPLIT_NO_EMPTY),range(0,9))));
    if(!$name || !preg_match('/^09[0-9]{9}$/',$phone) || !in_array($topic,imazh_topics(),true)||mb_strlen($message)>1500||mb_strlen($name)>100)wp_die('نام و شماره همراه را بررسی کنید.','',['response'=>400,'back_link'=>true]);
    $id=wp_insert_post(wp_slash(['post_type'=>'imazh_request','post_status'=>'private','post_title'=>$topic.' — '.$name,'post_content'=>$phone."\n".$message]),true);
    if(is_wp_error($id))wp_die('ثبت درخواست ممکن نیست.');
    update_post_meta($id,'_imazh_phone',$phone);
    wp_safe_redirect(add_query_arg('sent',$id,get_permalink(get_option('imazh_routes')[8])).'#request');exit;
}
add_action('admin_post_imazh_contact','imazh_submit');
add_action('admin_post_nopriv_imazh_contact','imazh_submit');
function imazh_states(){return ['تازه','در حال پیگیری','انجام شده'];}
add_action('add_meta_boxes_imazh_request',function(){
    add_meta_box('imazh_status','وضعیت پیگیری',function($post){
        wp_nonce_field('imazh_state','imazh_state_token');
        echo '<select name="imazh_status">';
        foreach(imazh_states() as $state)echo '<option '.selected(get_post_meta($post->ID,'_imazh_status',true),$state,false).'>'.esc_html($state).'</option>';
        echo '</select>';
    },'imazh_request','side','high');
});
add_action('save_post_imazh_request',function($id){
    if(current_user_can('manage_options') && wp_verify_nonce($_POST['imazh_state_token']??'','imazh_state') && in_array($_POST['imazh_status']??'',imazh_states(),true))
        update_post_meta($id,'_imazh_status',sanitize_text_field($_POST['imazh_status']));
});
add_filter('manage_imazh_request_posts_columns',static fn($columns)=>$columns+['tracking'=>'وضعیت','phone'=>'تلفن']);
add_action('manage_imazh_request_posts_custom_column',function($key,$id){
    if($key==='tracking')echo esc_html(get_post_meta($id,'_imazh_status',true)?:'تازه');
    if($key==='phone')echo esc_html(get_post_meta($id,'_imazh_phone',true));
},10,2);
add_action('admin_enqueue_scripts',function(){
    if(get_stylesheet()!=='imazh')return;
    wp_enqueue_style('imazh-studio-font',get_stylesheet_directory_uri().'/font.css',[],'1');
    wp_enqueue_style('imazh-studio',plugins_url('studio.css',__FILE__),['imazh-studio-font'],'1');
});
add_action('wp_dashboard_setup',function(){
    if(!current_user_can('edit_posts'))return;
    wp_add_dashboard_widget('imazh_quick','مدیریت ایماژ',function(){
        echo '<div class="imazh-shortcuts">';
        foreach(['post-new.php'=>'نوشته تازه','upload.php'=>'کتابخانه رسانه','edit.php?post_status=draft&post_type=post'=>'پیش‌نویس‌ها','edit.php?post_type=page'=>'برگه‌ها','edit-comments.php'=>'دیدگاه‌ها','edit.php?post_type=imazh_request'=>'درخواست‌های مشاوره','admin.php?page=wc-orders'=>'سفارش‌ها','edit.php?post_type=product'=>'محصولات'] as $link=>$title){
            if(!current_user_can('manage_options')&&str_contains($link,'imazh_request'))continue;
            if(!current_user_can('manage_woocommerce')&&str_contains($link,'wc-orders'))continue;
            echo '<a href="'.esc_url(admin_url($link)).'">'.esc_html($title).'</a>';
        }
        echo '</div>';
    });
});

add_action('admin_menu',function(){
    $screen=add_pages_page('تیم ایماژ','تیم ایماژ','manage_options','imazh-team','imazh_team_screen');
    add_action('load-'.$screen,function(){
        wp_enqueue_media();
        wp_enqueue_script('imazh-team',plugins_url('team.js',__FILE__),['media-editor'],'1',true);
    });
});
add_action('admin_post_imazh_team_save',function(){
    if(!current_user_can('manage_options'))wp_die('دسترسی مجاز نیست.');
    check_admin_referer('imazh_team_save');
    $people=[];
    foreach(wp_unslash($_POST['people']??[]) as $row){
        $name=sanitize_text_field($row['name']??'');
        if($name==='')continue;
        $img=absint($row['photo']??0);
        $people[]=[$name,sanitize_text_field($row['role']??''),sanitize_text_field($row['degree']??''),wp_attachment_is_image($img)?$img:0];
    }
    update_option('imazh_team',$people);
    wp_safe_redirect(admin_url('edit.php?post_type=page&page=imazh-team&updated=1'));exit;
});
function imazh_team_screen(){
    $people=get_option('imazh_team',[]);
    $people[]=['','','',0]; ?>
    <div class="wrap"><h1>تیم ایماژ</h1>
    <?php if(isset($_GET['updated'])): ?><p role="status">تغییرات ذخیره شد.</p><?php endif; ?>
    <p>برای افزودن همکار از ردیف آخر استفاده کنید. برای حذف، نام را خالی کنید و تغییرات را ذخیره کنید.</p>
    <form action="<?= esc_url(admin_url('admin-post.php')) ?>" method="post">
    <input type="hidden" name="action" value="imazh_team_save"><?php wp_nonce_field('imazh_team_save');submit_button('ذخیره تغییرات'); ?>
    <?php foreach($people as $i=>[$name,$role,$degree,$img]): ?>
    <fieldset class="imazh-person">
      <img width="64" height="64" alt="" <?= $img?'src="'.esc_url(wp_get_attachment_image_url($img,'thumbnail')).'"':'hidden' ?>>
      <input type="hidden" name="people[<?= intval($i) ?>][photo]" value="<?= intval($img) ?>">
      <button type="button" class="button">انتخاب عکس</button>
      <?php foreach(['name'=>'نام و نام خانوادگی','role'=>'سمت','degree'=>'تحصیلات'] as $key=>$label): ?>
        <label><?= esc_html($label) ?><input type="text" name="people[<?= intval($i) ?>][<?= esc_attr($key) ?>]" value="<?= esc_attr($$key) ?>"></label>
      <?php endforeach; ?>
    </fieldset>
    <?php endforeach;submit_button('ذخیره تغییرات'); ?></form></div>
<?php }
