<?php
// One-time migration from the Imazh archive into a fresh WordPress install only.
if (!defined('WP_CLI') || !WP_CLI || get_option('imazh_import_complete')) exit('Import already completed or unavailable.');
$archive=json_decode(file_get_contents('/tmp/content.json'),true,512,JSON_THROW_ON_ERROR);
if (!class_exists('WooCommerce') || $archive['version']!==1 || !is_dir('/tmp/media')) WP_CLI::error('Missing WooCommerce or content.');
require_once ABSPATH.'wp-admin/includes/image.php';
require_once ABSPATH.'wp-admin/includes/media.php';
require_once ABSPATH.'wp-admin/includes/file.php';
function imazh_checked($result){
    if (is_wp_error($result)) WP_CLI::error($result->get_error_message());
    return $result;
}
$routes=$terms=$by_slug=[];
global $media; $media=get_option('imazh_seed_media',[]);
$uploads=wp_upload_dir();
$dir=$uploads['basedir'].'/imazh';
wp_mkdir_p($dir);
add_filter('intermediate_image_sizes_advanced',static function($sizes){
    return array_intersect_key($sizes,array_flip(['thumbnail','medium_large','woocommerce_thumbnail','woocommerce_single']));
});
$labels=[];
foreach($archive['pages'] as $p)foreach($p['images'] as $j=>$file){
    $labels[$file]=$p['slot']===30?$archive['team'][$j][0]:$p['title'].' '.($j+1);
}
foreach(glob('/tmp/media/*') as $file){
    $name=basename($file); $key='/media/'.$name;
    if(isset($media[$key]))continue;
    $dest=$dir.'/'.$name;
    if(!copy($file,$dest)) WP_CLI::error('Cannot copy '.$name);
    $title=$labels[$key]??pathinfo($name,PATHINFO_FILENAME);
    $id=imazh_checked(wp_insert_attachment(['post_title'=>$title,'post_name'=>'imazh-media-'.pathinfo($name,PATHINFO_FILENAME),'post_mime_type'=>wp_check_filetype($name)['type'],'post_status'=>'inherit','post_author'=>1],$dest,0,true));
    wp_update_attachment_metadata($id,wp_generate_attachment_metadata($id,$dest));
    if(isset($labels[$key]))update_post_meta($id,'_wp_attachment_image_alt',$title);
    $media[$key]=$id;
    update_option('imazh_seed_media',$media,false);
    if(count($media)%20===0)WP_CLI::log(count($media).' files');
}
function media_link($src){
    global $media;
    return isset($media[$src])?wp_get_attachment_url($media[$src]):$src;
}
foreach($archive['pages'] as $p){
    $type=$p['kind']; $slot=$p['slot'];
    if(!in_array($type,['category','post_tag','product_cat'],true))continue;
    $slug=basename($p['slug']);
    $term=get_term_by('slug',$slug,$type);
    $id=$term?$term->term_id:imazh_checked(wp_insert_term($p['title'],$type,['slug'=>$slug]))['term_id'];
    $routes[$slot]=$terms[$p['slug']]=(int)$id;
}
foreach(['hello-world'=> 'post','sample-page'=>'page'] as $slug=>$type){
    $demo=get_page_by_path($slug,OBJECT,[$type]);
    if($demo)wp_delete_post($demo->ID,true);
}
foreach($archive['pages'] as $p){
    $i=$p['slot'];
    if($i>=59&&$i<170)continue;
    $slug=$p['slug']?:'home';
    $type=$i===58?'product':($i>=32&&$i<=57?'post':'page');
    $content='';
    foreach($p['body'] as $line){
        if(!$line)continue;
        $text=esc_html($line);
        if(preg_match('~^https?://~',$line))$text='<a href="'.esc_url($line).'">'.$text.'</a>';
        $content.="<!-- wp:paragraph -->\n<p>$text</p>\n<!-- /wp:paragraph -->\n\n";
    }
    if($i===30)$content='';
    foreach($p['links'] as [$label,$href]){
        $content.='<p><a class="soft" href="'.esc_url(media_link($href)).'">'.esc_html($label).'</a></p>';
    }
    foreach($p['videos'] as $src){
        $content.=str_starts_with($src,'/media/')?'[video src="'.esc_url(media_link($src)).'" preload="none"]':'[imazh_aparat id="'.sanitize_key_safe(basename(dirname(dirname($src)))).'"]';
    }
    $photos=array_map(fn($file)=>$media[$file],$p['images']);
    if($i!==30 && $i!==58 && count($photos)>1){
        $gallery=$type==='post'?array_slice($photos,1):$photos;
        $content.="\n\n<!-- wp:shortcode -->\n[gallery link=\"file\" columns=\"2\" size=\"medium_large\" ids=\"".implode(',',$gallery)."\"]\n<!-- /wp:shortcode -->";
    }
    $short=[3=>'woocommerce_my_account',4=>'woocommerce_cart',5=>'woocommerce_checkout',12=>'woocommerce_cart',7=>'imazh_saved',8=>'imazh_contact',30=>'imazh_team'];
    if(isset($short[$i]))$content="<!-- wp:shortcode -->\n[".$short[$i]."]\n<!-- /wp:shortcode -->";
    $existing=get_page_by_path(basename($slug),OBJECT,[$type]);
    $post=['post_type'=>$type,'post_status'=>'publish','post_name'=>basename($slug),'post_title'=>$p['title'],'post_content'=>$content,'comment_status'=>$type==='page'?'closed':'open','post_author'=>1];
    if($existing)$post['ID']=$existing->ID;
    if(!empty($p['iso'])){
        $post['post_date_gmt']=$p['iso'];$post['post_date']=get_date_from_gmt($p['iso']);
    }
    $id=imazh_checked(wp_insert_post(wp_slash($post),true));
    $routes[$i]=$by_slug[$p['slug']]=$id;
    update_post_meta($id,'_imazh_slot',$i);
    if($p['date'])update_post_meta($id,'_imazh_date',explode(' ',$p['date'])[0]);
    if(!empty($p['body'][0]) && $i!==30)update_post_meta($id,'_yoast_wpseo_metadesc',wp_html_excerpt(implode(' ',$p['body']),150,'…'));
    if($photos && $i!==30)set_post_thumbnail($id,$photos[0]);
    if($i===30){
        $team=[];
        foreach($archive['team'] as $n=>$member)$team[]=array_merge($member,[$photos[$n]]);
        update_option('imazh_team',$team,false);
    }
    if($type==='post'){
        $tags=$cats=[];
        foreach($p['tags'] as $t){
            if(str_starts_with($t,'category/'))$cats[]=$terms[$t];else $tags[]=$terms[$t];
        }
        wp_set_post_categories($id,$cats);
        wp_set_post_terms($id,$tags,'post_tag');
    }
    if($i===58){
        $book=new WC_Product_Simple($id);
        $book->set_regular_price('520000');
        $book->set_price('520000');
        $book->set_stock_status('instock');
        $book->set_category_ids([$routes[62]]);
        $book->set_image_id($photos[0]);
        $book->set_short_description(esc_html($p['body'][0]));
        $book->save();
    }
}
foreach($archive['comments'] as $comment){
    $target=$by_slug[$comment['slug']];
    if(!get_comments(['post_id'=>$target,'search'=>$comment['message']]))wp_insert_comment(['comment_post_ID'=>$target,'comment_author'=>$comment['name'],'comment_content'=>$comment['message'],'comment_approved'=>1,'comment_date'=>'2025-08-19 11:00:00']);
}
update_option('imazh_routes',$routes);
foreach(['page_on_front'=>0,'page_for_posts'=>31,'woocommerce_shop_page_id'=>1,'woocommerce_cart_page_id'=>4,'woocommerce_checkout_page_id'=>5,'woocommerce_myaccount_page_id'=>3,'default_category'=>59] as $key=>$i)update_option($key,$routes[$i]);
foreach(['show_on_front'=>'page','blogdescription'=>'پژوهش، ارزیابی و درمان در حوزه سلامت مغز و روان','woocommerce_default_country'=>'IR:THR','woocommerce_currency'=>'IRT','woocommerce_price_num_decimals'=>0,'woocommerce_currency_pos'=>'right_space','woocommerce_price_thousand_sep'=>',','woocommerce_allowed_countries'=>'specific','woocommerce_specific_allowed_countries'=>['IR'],'woocommerce_enable_myaccount_registration'=>'yes','woocommerce_coming_soon'=>'no','woocommerce_store_address'=>'خیابان کریمخان، خیابان ویلا، خیابان کلانتری، پلاک ۶۹','woocommerce_store_city'=>'تهران','woocommerce_onboarding_profile'=>['completed'=>true],'woocommerce_permalinks'=>['product_base'=>'/shop','category_base'=>'product-category','tag_base'=>'product-tag'],'posts_per_page'=>12,'default_ping_status'=>'closed'] as $k=>$v) update_option($k,$v);
wp_update_user(['ID'=>1,'display_name'=>'انستیتو مغز ایماژ','user_nicename'=>'soltani']);
update_option('imazh_import_complete',1);
WP_CLI::success('Imported '.count($routes).' routes, '.count($media).' assets.');
function sanitize_key_safe($s){return preg_replace('/[^A-Za-z0-9]/','',$s);}
