-- DEMO DATA ONLY: run after services.sql (running it twice duplicates the rows)
insert into public.ads (freelancer_id, title, description, price, image_url, images, country, city, status)
select p.id, v.title, v.description, v.price,
       'https://picsum.photos/seed/' || v.seed || '1/900/600',
       array['https://picsum.photos/seed/' || v.seed || '2/900/600',
             'https://picsum.photos/seed/' || v.seed || '3/900/600'],
       p.country, p.city, 'active'
from (select id, country, city from public.profiles where role = 'freelancer' order by created_at limit 2) p
cross join (values
  ('تصميم موقع تعريفي', 'تصميم موقع متجاوب يعمل على الجوال والكمبيوتر.', 250, 'web'),
  ('تطوير تطبيق ويب', 'تطوير تطبيق ويب باستخدام React و Next.js.', 600, 'app')
) as v(title, description, price, seed);
