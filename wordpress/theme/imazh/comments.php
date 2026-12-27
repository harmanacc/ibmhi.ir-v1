<?php if(post_password_required())return; ?>
<section class="discussion"><h2>دیدگاه‌ها</h2>
<?php if(have_comments()): ?><ol><?php wp_list_comments(['avatar_size'=>0,'style'=>'ol']); ?></ol><?php the_comments_pagination(); endif;
comment_form(['class_submit'=>'btn','title_reply'=>'ثبت دیدگاه','label_submit'=>'ارسال دیدگاه']); ?>
</section>
