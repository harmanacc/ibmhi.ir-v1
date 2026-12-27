<?php
defined('ABSPATH')||exit;
function imazh_course_fields(){
    return ['when'=>'زمان برگزاری','where'=>'محل یا شیوه برگزاری','teacher'=>'مدرس یا مدرسین'];
}
add_action('add_meta_boxes_page',function(){
    add_meta_box('imazh-course','مشخصات دوره',function($post){
        wp_nonce_field('imazh_course','course_token');
        $details=get_post_meta($post->ID,'_imazh_course',true)?:[];
        echo '<p>برای نمایش در فهرست دوره‌ها، وضعیت و زمان را مشخص کنید.</p><select class="widefat" name="course[state]">';
        foreach([''=>'برگه عادی','open'=>'پذیرش درخواست','past'=>'برگزار شده'] as $key=>$title)echo '<option value="'.$key.'" '.selected($details['state']??'',$key,false).'>'.$title.'</option>';
        echo '</select>';
        foreach(imazh_course_fields() as $key=>$title)echo '<p><label>'.$title.'<input class="widefat" name="course['.$key.']" value="'.esc_attr($details[$key]??'').'"></label></p>';
    },'page','side');
});
add_action('save_post_page',function($id){
    if(!current_user_can('edit_post',$id)||!wp_verify_nonce($_POST['course_token']??'','imazh_course')||wp_is_post_revision($id))return;
    $data=wp_unslash($_POST['course']??[]);
    if(empty($data['state'])){delete_post_meta($id,'_imazh_course');return;}
    if(!in_array($data['state'],['past','open'],true))return;
    $details=['state'=>$data['state']];
    foreach(imazh_course_fields() as $key=>$label)$details[$key]=sanitize_text_field($data[$key]??'');
    update_post_meta($id,'_imazh_course',$details);
});
