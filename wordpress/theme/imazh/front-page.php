<?php get_header(); ?>
<section class="hero">
        <div class="intro wrap">
          <h1>
            انستیتو مغز <span>ایماژ</span>
          </h1>
          <p>پژوهش، ارزیابی و درمان در حوزه سلامت مغز و روان</p>
          <div class="actions">
            <a class="btn" href="<?= esc_url(imazh_url(8)) ?>#request">
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.6"
                fill="none"
                stroke-linejoin="round"
                stroke-linecap="round"
              >
                <path d="M9 19H5l-3 3V9q0-6 6-6h8q6 0 6 6v4q0 6-6 6h-3M6 11h3l2-4 2 8 2-4h3" />
              </svg>
              درخواست مشاوره
            </a>
            <a class="more" href="<?= esc_url(imazh_url(26)) ?>">
              آشنایی با ایماژ
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                stroke="currentColor"
                stroke-width="1.5"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 10H2m6-6-6 6 6 6" />
              </svg>
            </a>
          </div>
        </div>
        <figure class="waves">
 <canvas class="signal" aria-hidden="true"></canvas>
 <figcaption><span>نمایش ریتم‌های مغزی</span><div role="group" aria-label="انتخاب ریتم نمایشی">
 <?php foreach (['δ'=>'دلتا','θ'=>'تتا','α'=>'آلفا','β'=>'بتا'] as $symbol=>$label): ?>
 <button type="button" aria-pressed="<?= $symbol==='α'?'true':'false' ?>"><i aria-hidden="true"><?= $symbol ?></i><?= $label ?></button>
 <?php endforeach; ?></div></figcaption>
</figure></section>
<?php get_template_part('journey'); ?>
<section class="wrap block serviceBlock"><h2>خدمات ایماژ</h2><?php imazh_services(); ?></section>
<section class="feature"><div class="wrap split"><div>
 <svg class="researchMark" viewBox="0 0 180 60" aria-hidden="true" fill="none" stroke="currentColor">
 <?php for ($i=0;$i<11;$i++): ?><path d="M0 30 Q32 <?= 6+$i*5 ?> 50 30 T90 30 Q108 <?= -20+$i*10 ?> 124 30 T180 30"/><?php endfor; ?>
 </svg><small>پژوهش در ایماژ</small><h2>پایگاه داده مغز کودکان ایرانی</h2></div>
 <div><p>داده‌های نوار مغزی و عملکرد شناختی ۱۰۰ کودک ۶ تا ۱۱ ساله برای پژوهشگران علوم اعصاب در دسترس است.</p>
 <a class="more" href="<?= esc_url(imazh_url(11)) ?>">دسترسی به داده‌ها</a></div></div></section>
<?php while(have_posts()): the_post(); the_content(); endwhile;
foreach([61,60,59] as $slot) imazh_latest($slot,3);
get_footer();
