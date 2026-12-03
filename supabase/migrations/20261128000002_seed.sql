-- Initial content. Only verified facts; everything else is an explicit [PLACEHOLDER]
-- and left as draft so it is never published until edited in /admin.

insert into profiles (full_name, headline, intro, biography, objectives, interests, location, social_links, status)
values (
  'Mohamed Kerim Jbeli',
  '{"en":"Developer. Builder. Leader.","fr":"Développeur. Bâtisseur. Leader."}',
  '{"en":"I build software, explore cybersecurity and lead teams that turn ideas into real projects.","fr":"Je conçois des logiciels, j''explore la cybersécurité et je dirige des équipes qui transforment des idées en projets concrets."}',
  '{"en":"[PLACEHOLDER] Professional biography — edit in Admin → Profile.","fr":"[À COMPLÉTER] Biographie professionnelle — à modifier dans Admin → Profil."}',
  '{"en":"[PLACEHOLDER] Professional objectives.","fr":"[À COMPLÉTER] Objectifs professionnels."}',
  '{"en":"Software development, cybersecurity, entrepreneurship, leadership.","fr":"Développement logiciel, cybersécurité, entrepreneuriat, leadership."}',
  'Tunisia',
  '[{"label":"LinkedIn","url":""},{"label":"GitHub","url":""}]',
  'published'
);

with p as (
  insert into projects (slug, category, project_status, status, featured, sort_order, technologies, website_url)
  values ('we-are-ben-arous', 'Web Development / Digital Platform', 'completed', 'published', true, 0,
          array['Leaflet','OpenStreetMap','Instagram embeds','Netlify'], 'https://we-are-ben-arous.netlify.app/en')
  returning id
)
insert into project_translations (project_id, locale, title, summary, description, objectives, challenges, solutions, results)
select id, 'en', 'We Are Ben Arous',
  'A regional discovery and storytelling platform for the places, heritage and people of Ben Arous, Tunisia.',
  'We Are Ben Arous presents the twelve delegations of the Ben Arous governorate through a swipeable delegation carousel, an interactive map of Tunisia built with Leaflet and OpenStreetMap data, a directory of community-shared discoveries organized by delegation, and a feed of the project''s Instagram reels and posts.',
  'Help people rediscover their own region by telling the stories behind its places, starting with Ben Arous and designed to extend to the other 23 governorates.',
  'Presenting a whole governorate in a way that stays navigable on mobile, and embedding third-party social content without loading it before the visitor chooses to.',
  'A drag/swipe/arrow carousel for the twelve delegations, a map that marks regions as available or coming soon, and Instagram posts that only load after an explicit "Load post" action.',
  'Delivered and live. Ben Arous is the first region open to explore.'
from p
union all
select id, 'fr', 'We Are Ben Arous',
  'Une plateforme régionale de découverte et de récits consacrée aux lieux, au patrimoine et aux habitants de Ben Arous, en Tunisie.',
  'We Are Ben Arous présente les douze délégations du gouvernorat de Ben Arous à travers un carrousel de délégations, une carte interactive de la Tunisie réalisée avec Leaflet et les données OpenStreetMap, un répertoire de découvertes partagées par la communauté et un fil des publications Instagram du projet.',
  'Aider chacun à redécouvrir sa région en racontant l''histoire de ses lieux, en commençant par Ben Arous, avec une conception extensible aux 23 autres gouvernorats.',
  'Présenter tout un gouvernorat de manière fluide sur mobile, et intégrer des contenus sociaux tiers sans les charger avant le choix du visiteur.',
  'Un carrousel navigable au glisser, au toucher ou aux flèches, une carte indiquant les régions disponibles ou à venir, et des publications Instagram chargées uniquement après une action explicite.',
  'Livré et en ligne. Ben Arous est la première région ouverte à l''exploration.'
from p;

with p as (
  insert into projects (slug, category, project_status, status, featured, sort_order, technologies)
  values ('cyberguard', 'Cybersecurity / Python', 'in_development', 'published', true, 1, array['Python'])
  returning id
)
insert into project_translations (project_id, locale, title, summary, description)
select id, 'en', 'CyberGuard', 'A Python cybersecurity application, currently in development.',
  '[PLACEHOLDER] Describe the application concept and the features implemented so far.' from p
union all
select id, 'fr', 'CyberGuard', 'Une application de cybersécurité en Python, actuellement en développement.',
  '[À COMPLÉTER] Décrire le concept et les fonctionnalités déjà implémentées.' from p;

with p as (
  insert into projects (slug, category, project_status, status, featured, sort_order)
  values ('space-dodge', 'Game Development', 'archived', 'published', false, 2)
  returning id
)
insert into project_translations (project_id, locale, title, summary, description)
select id, 'en', 'Space Dodge', 'An archived game development portfolio project.',
  '[PLACEHOLDER] Add verified implementation details.' from p
union all
select id, 'fr', 'Space Dodge', 'Un projet de développement de jeu archivé.',
  '[À COMPLÉTER] Ajouter les détails d''implémentation vérifiés.' from p;

with p as (
  insert into projects (slug, category, project_status, status, featured, sort_order)
  values ('project-first-dinar', 'Pending', 'pending_verification', 'draft', false, 3)
  returning id
)
insert into project_translations (project_id, locale, title, summary)
select id, 'en', 'Project First Dinar', 'Pending content verification.' from p
union all
select id, 'fr', 'Project First Dinar', 'Contenu en attente de vérification.' from p;

insert into experiences (organization, kind, role, description, status, sort_order, is_current)
values ('Tunivisions ESGITECH', 'leadership',
  '{"en":"Founding President","fr":"Président fondateur"}',
  '{"en":"[PLACEHOLDER] Describe the club and your responsibilities.","fr":"[À COMPLÉTER] Décrire le club et vos responsabilités."}',
  'published', 0, false);

insert into achievements (kind, title, description, issuer, status, sort_order)
values ('competition',
  '{"en":"National Youth Observatory Hackathon — Second Place","fr":"Hackathon de l''Observatoire National de la Jeunesse — 2e place"}',
  '{"en":"[PLACEHOLDER] Add the project and date.","fr":"[À COMPLÉTER] Ajouter le projet et la date."}',
  'National Youth Observatory', 'published', 0);

insert into skills (name, category, status, sort_order) values
  ('Python', 'development', 'published', 0),
  ('Web development', 'development', 'published', 1),
  ('Cybersecurity', 'cybersecurity', 'published', 2),
  ('Team leadership', 'leadership', 'published', 3),
  ('Entrepreneurship', 'entrepreneurship', 'published', 4);

insert into site_settings (key, value) values
  ('seo', '{"title":{"en":"Mohamed Kerim Jbeli — Developer. Builder. Leader.","fr":"Mohamed Kerim Jbeli — Développeur. Bâtisseur. Leader."},"description":{"en":"Portfolio of Mohamed Kerim Jbeli: software development, cybersecurity, entrepreneurship and leadership.","fr":"Portfolio de Mohamed Kerim Jbeli : développement logiciel, cybersécurité, entrepreneuriat et leadership."}}'),
  ('contact', '{"email":"","available":true}');
