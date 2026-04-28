-- Pinder — Seed Data (development only)
-- 20 fake pets across Warsaw
-- Run AFTER migration.sql in Supabase SQL Editor

-- ─── Fake auth users ──────────────────────────────────────────────────────────
-- All passwords are: Pinder2024!
INSERT INTO auth.users (
  id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  is_super_admin, created_at, updated_at
) VALUES
  ('a1000000-0000-0000-0000-000000000001','authenticated','authenticated','pawel.kowalski@test.pl',  crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Paweł"}',   false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000002','authenticated','authenticated','anna.nowak@test.pl',       crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Anna"}',    false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000003','authenticated','authenticated','tomasz.wisniewski@test.pl',crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Tomasz"}',  false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000004','authenticated','authenticated','katarzyna.wojcik@test.pl', crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Kasia"}',   false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000005','authenticated','authenticated','marek.kaminski@test.pl',   crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Marek"}',   false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000006','authenticated','authenticated','monika.lewandowska@test.pl',crypt('Pinder2024!', gen_salt('bf')),NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Monika"}',  false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000007','authenticated','authenticated','piotr.zielinski@test.pl',  crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Piotr"}',   false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000008','authenticated','authenticated','ewa.szymanska@test.pl',    crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Ewa"}',     false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000009','authenticated','authenticated','krzysztof.dabek@test.pl',  crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Krzysztof"}',false,NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000010','authenticated','authenticated','agnieszka.mazur@test.pl',  crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Agnieszka"}',false,NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000011','authenticated','authenticated','rafal.krawczyk@test.pl',   crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Rafał"}',   false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000012','authenticated','authenticated','magdalena.krol@test.pl',   crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Magda"}',   false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000013','authenticated','authenticated','bartosz.wozniak@test.pl',  crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Bartek"}',  false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000014','authenticated','authenticated','joanna.piotrowska@test.pl',crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Joanna"}',  false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000015','authenticated','authenticated','michal.grabowski@test.pl', crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Michał"}',  false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000016','authenticated','authenticated','natalia.nowicka@test.pl',  crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Natalia"}', false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000017','authenticated','authenticated','lukasz.pawlak@test.pl',    crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Łukasz"}',  false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000018','authenticated','authenticated','sylwia.michalska@test.pl', crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Sylwia"}',  false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000019','authenticated','authenticated','dariusz.blach@test.pl',    crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Darek"}',   false, NOW(), NOW()),
  ('a1000000-0000-0000-0000-000000000020','authenticated','authenticated','izabela.jankowska@test.pl',crypt('Pinder2024!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{"display_name":"Iza"}',     false, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- ─── Profiles (trigger creates these, but insert explicitly for idempotency) ──
INSERT INTO profiles (id, display_name) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Paweł'),
  ('a1000000-0000-0000-0000-000000000002', 'Anna'),
  ('a1000000-0000-0000-0000-000000000003', 'Tomasz'),
  ('a1000000-0000-0000-0000-000000000004', 'Kasia'),
  ('a1000000-0000-0000-0000-000000000005', 'Marek'),
  ('a1000000-0000-0000-0000-000000000006', 'Monika'),
  ('a1000000-0000-0000-0000-000000000007', 'Piotr'),
  ('a1000000-0000-0000-0000-000000000008', 'Ewa'),
  ('a1000000-0000-0000-0000-000000000009', 'Krzysztof'),
  ('a1000000-0000-0000-0000-000000000010', 'Agnieszka'),
  ('a1000000-0000-0000-0000-000000000011', 'Rafał'),
  ('a1000000-0000-0000-0000-000000000012', 'Magda'),
  ('a1000000-0000-0000-0000-000000000013', 'Bartek'),
  ('a1000000-0000-0000-0000-000000000014', 'Joanna'),
  ('a1000000-0000-0000-0000-000000000015', 'Michał'),
  ('a1000000-0000-0000-0000-000000000016', 'Natalia'),
  ('a1000000-0000-0000-0000-000000000017', 'Łukasz'),
  ('a1000000-0000-0000-0000-000000000018', 'Sylwia'),
  ('a1000000-0000-0000-0000-000000000019', 'Darek'),
  ('a1000000-0000-0000-0000-000000000020', 'Iza')
ON CONFLICT (id) DO NOTHING;

-- ─── Pets — 20 pets across Warsaw ─────────────────────────────────────────────
-- Districts: Śródmieście, Mokotów, Praga, Wola, Ochota, Żoliborz, Ursynów, Białołęka, Bielany, Targówek
-- Coordinates format: ST_GeographyFromText('SRID=4326;POINT(longitude latitude)')

INSERT INTO pets (id, owner_id, name, type, breed, age_months, gender, bio, photos, personality_tags, location, location_city, is_active) VALUES

-- 1. Burek — Labrador, Śródmieście
('b1000000-0000-0000-0000-000000000001',
 'a1000000-0000-0000-0000-000000000001',
 'Burek', 'dog', 'Labrador Retriever', 24, 'male',
 'Woof! I''m Burek and I LOVE everyone I meet. Tennis balls are my religion. Looking for a playmate who can keep up with my energy!',
 ARRAY['https://images.dog.ceo/breeds/labrador/n02099712_614.jpg'],
 ARRAY['Energetic','Playful','Social','Foodie'],
 ST_GeographyFromText('SRID=4326;POINT(21.0122 52.2297)'),
 'Śródmieście', true),

-- 2. Misia — British Shorthair, Mokotów
('b1000000-0000-0000-0000-000000000002',
 'a1000000-0000-0000-0000-000000000002',
 'Misia', 'cat', 'British Shorthair', 36, 'female',
 'I''m Misia and I have very sophisticated taste — in food, napping spots, and friends. Seeking a calm companion who appreciates fine chin scratches.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Gustav_chocolate.jpg/800px-Gustav_chocolate.jpg'],
 ARRAY['Calm','Cuddly','Independent','Gentle'],
 ST_GeographyFromText('SRID=4326;POINT(21.0178 52.1955)'),
 'Mokotów', true),

-- 3. Max — Golden Retriever, Praga-Południe
('b1000000-0000-0000-0000-000000000003',
 'a1000000-0000-0000-0000-000000000003',
 'Max', 'dog', 'Golden Retriever', 18, 'male',
 'Hi! I''m Max! Did you throw that? I''ll fetch it! Are we friends now? I think we''re friends. I love everyone!',
 ARRAY['https://images.dog.ceo/breeds/retriever-golden/n02099601_6780.jpg'],
 ARRAY['Playful','Social','Goofy','Energetic'],
 ST_GeographyFromText('SRID=4326;POINT(21.0650 52.2362)'),
 'Praga-Południe', true),

-- 4. Luna — Siamese, Wola
('b1000000-0000-0000-0000-000000000004',
 'a1000000-0000-0000-0000-000000000004',
 'Luna', 'cat', 'Siamese', 28, 'female',
 'I am Luna, and yes, I am this beautiful. I have strong opinions about everything and I''m not afraid to voice them. Looking for someone who listens.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/2/2b/WPalmerLilyBrown.jpg'],
 ARRAY['Social','Curious','Adventurous','Independent'],
 ST_GeographyFromText('SRID=4326;POINT(20.9700 52.2320)'),
 'Wola', true),

-- 5. Rex — German Shepherd, Ochota
('b1000000-0000-0000-0000-000000000005',
 'a1000000-0000-0000-0000-000000000005',
 'Rex', 'dog', 'German Shepherd', 42, 'male',
 'I''m Rex. Serious about playtime, serious about snacks, and very serious about protecting my favorite humans. Looking for a loyal friend.',
 ARRAY['https://images.dog.ceo/breeds/germanshepherd/n02106662_9007.jpg'],
 ARRAY['Protective','Athletic','Calm','Gentle'],
 ST_GeographyFromText('SRID=4326;POINT(20.9830 52.2197)'),
 'Ochota', true),

-- 6. Zuzia — Poodle, Żoliborz
('b1000000-0000-0000-0000-000000000006',
 'a1000000-0000-0000-0000-000000000006',
 'Zuzia', 'dog', 'Poodle', 14, 'female',
 'Bonjour! I''m Zuzia. Don''t let the curls fool you — I''m athletic and clever. I speak three languages (bark, woof, and yip). Très charmante!',
 ARRAY['https://images.dog.ceo/breeds/poodle-standard/n02113799_3316.jpg'],
 ARRAY['Playful','Social','Curious','Adventurous'],
 ST_GeographyFromText('SRID=4326;POINT(21.0080 52.2700)'),
 'Żoliborz', true),

-- 7. Tygrys — Bengal, Ursynów
('b1000000-0000-0000-0000-000000000007',
 'a1000000-0000-0000-0000-000000000007',
 'Tygrys', 'cat', 'Bengal', 20, 'male',
 'I''m Tygrys and I''m basically a wild tiger in a small body. I climb everything. I knock everything off tables. I have zero regrets.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/b/ba/Paintedcats_Red_Star_standing.jpg'],
 ARRAY['Energetic','Adventurous','Curious','Athletic'],
 ST_GeographyFromText('SRID=4326;POINT(21.0300 52.1500)'),
 'Ursynów', true),

-- 8. Bella — Husky, Białołęka
('b1000000-0000-0000-0000-000000000008',
 'a1000000-0000-0000-0000-000000000008',
 'Bella', 'dog', 'Husky', 30, 'female',
 'BELLA! (I shout my own name because I''m dramatic.) I howl at the moon, I run for miles, and I demand cuddles immediately after. Contradiction? No, art.',
 ARRAY['https://images.dog.ceo/breeds/husky/n02110185_10047.jpg'],
 ARRAY['Energetic','Adventurous','Goofy','Social'],
 ST_GeographyFromText('SRID=4326;POINT(21.0600 52.3100)'),
 'Białołęka', true),

-- 9. Azor — Beagle, Bielany
('b1000000-0000-0000-0000-000000000009',
 'a1000000-0000-0000-0000-000000000009',
 'Azor', 'dog', 'Beagle', 22, 'male',
 'My nose knows things. Mysteries, adventures, and where the treats are hidden. I''m Azor and I will sniff my way into your heart.',
 ARRAY['https://images.dog.ceo/breeds/beagle/n02088364_11136.jpg'],
 ARRAY['Curious','Playful','Foodie','Adventurous'],
 ST_GeographyFromText('SRID=4326;POINT(20.9400 52.2900)'),
 'Bielany', true),

-- 10. Kitka — Maine Coon, Targówek
('b1000000-0000-0000-0000-000000000010',
 'a1000000-0000-0000-0000-000000000010',
 'Kitka', 'cat', 'Maine Coon', 48, 'female',
 'I am Kitka, queen of Targówek. My fur is magnificent, my purr is thunderous, and my napping skills are Olympic level. Bow down.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/5/5f/Maine_Coon_cat_by_Tomitheos.JPG'],
 ARRAY['Calm','Cuddly','Gentle','Social'],
 ST_GeographyFromText('SRID=4326;POINT(21.0700 52.2800)'),
 'Targówek', true),

-- 11. Bruno — Rottweiler, Bemowo
('b1000000-0000-0000-0000-000000000011',
 'a1000000-0000-0000-0000-000000000011',
 'Bruno', 'dog', 'Rottweiler', 36, 'male',
 'Big body, even bigger heart. I''m Bruno and yes I look scary but I cry at squirrel videos. Looking for someone who won''t judge me.',
 ARRAY['https://images.dog.ceo/breeds/rottweiler/n02106550_1316.jpg'],
 ARRAY['Protective','Calm','Gentle','Cuddly'],
 ST_GeographyFromText('SRID=4326;POINT(20.9100 52.2300)'),
 'Bemowo', true),

-- 12. Pusia — Persian, Włochy
('b1000000-0000-0000-0000-000000000012',
 'a1000000-0000-0000-0000-000000000012',
 'Pusia', 'cat', 'Persian', 60, 'female',
 'I am Pusia. I have been perfecting the art of looking beautiful while doing nothing for 5 years. It''s harder than it looks. Seeking admiration.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/1/15/White_Persian_Cat.jpg'],
 ARRAY['Calm','Independent','Gentle','Lazy'],
 ST_GeographyFromText('SRID=4326;POINT(20.9300 52.1900)'),
 'Włochy', true),

-- 13. Leo — Dachshund, Wilanów
('b1000000-0000-0000-0000-000000000013',
 'a1000000-0000-0000-0000-000000000013',
 'Leo', 'dog', 'Dachshund', 16, 'male',
 'I''m Leo. Short legs, long ambitions. I can reach the sofa if I try hard enough and I bring that same energy to every friendship.',
 ARRAY['https://images.dog.ceo/breeds/dachshund/dog-1018330_640.jpg'],
 ARRAY['Playful','Curious','Goofy','Energetic'],
 ST_GeographyFromText('SRID=4326;POINT(21.0900 52.1600)'),
 'Wilanów', true),

-- 14. Munia — Ragdoll, Rembertów
('b1000000-0000-0000-0000-000000000014',
 'a1000000-0000-0000-0000-000000000014',
 'Munia', 'cat', 'Ragdoll', 32, 'female',
 'I go limp when picked up because I trust you completely — that''s my whole personality. I''m Munia and I give full heart, 100% of the time.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/1/18/Long_Haired_Calico.jpg'],
 ARRAY['Cuddly','Calm','Gentle','Social'],
 ST_GeographyFromText('SRID=4326;POINT(21.1500 52.2200)'),
 'Rembertów', true),

-- 15. Duke — Boxer, Wawer
('b1000000-0000-0000-0000-000000000015',
 'a1000000-0000-0000-0000-000000000015',
 'Duke', 'dog', 'Boxer', 26, 'male',
 'DUKE HERE! I bounce. I box the air. I drool a little. I love unconditionally. If you want low drama and high energy — call me.',
 ARRAY['https://images.dog.ceo/breeds/boxer/n02108089_2143.jpg'],
 ARRAY['Energetic','Playful','Social','Goofy'],
 ST_GeographyFromText('SRID=4326;POINT(21.1200 52.2000)'),
 'Wawer', true),

-- 16. Zefir — Corgi, Praga-Północ
('b1000000-0000-0000-0000-000000000016',
 'a1000000-0000-0000-0000-000000000016',
 'Zefir', 'dog', 'Corgi', 12, 'male',
 'My name is Zefir and my butt wiggles when I''m happy. It wiggles a lot. I''m basically royalty but I''m very approachable about it.',
 ARRAY['https://images.dog.ceo/breeds/corgi-cardigan/n02113186_10475.jpg'],
 ARRAY['Playful','Social','Curious','Energetic'],
 ST_GeographyFromText('SRID=4326;POINT(21.0400 52.2500)'),
 'Praga-Północ', true),

-- 17. Milka — Scottish Fold, Ursynów South
('b1000000-0000-0000-0000-000000000017',
 'a1000000-0000-0000-0000-000000000017',
 'Milka', 'cat', 'Scottish Fold', 18, 'female',
 'Those are my real ears, yes. I''m Milka and I look perpetually surprised because life IS surprising. Also, I sit like a human. We don''t talk about it.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/5/5d/Adult_Scottish_Fold.jpg'],
 ARRAY['Calm','Curious','Gentle','Cuddly'],
 ST_GeographyFromText('SRID=4326;POINT(21.0200 52.1400)'),
 'Ursynów', true),

-- 18. Rocky — French Bulldog, Żoliborz North
('b1000000-0000-0000-0000-000000000018',
 'a1000000-0000-0000-0000-000000000018',
 'Rocky', 'dog', 'French Bulldog', 20, 'male',
 'Rocky. Like the movie. Except I mostly nap and eat. But when I play, I play with my WHOLE heart (and then nap immediately after).',
 ARRAY['https://images.dog.ceo/breeds/bulldog-french/n02108915_4524.jpg'],
 ARRAY['Lazy','Cuddly','Playful','Foodie'],
 ST_GeographyFromText('SRID=4326;POINT(21.0050 52.2850)'),
 'Żoliborz', true),

-- 19. Dusia — Russian Blue, Bielany South
('b1000000-0000-0000-0000-000000000019',
 'a1000000-0000-0000-0000-000000000019',
 'Dusia', 'cat', 'Russian Blue', 40, 'female',
 'I am Dusia. My eyes are green, my fur is silver, and my taste in friends is very selective. If I choose you, consider yourself honoured.',
 ARRAY['https://upload.wikimedia.org/wikipedia/commons/e/e1/Russian_blue_2.jpg'],
 ARRAY['Shy','Independent','Gentle','Calm'],
 ST_GeographyFromText('SRID=4326;POINT(20.9500 52.2700)'),
 'Bielany', true),

-- 20. Toffi — Mixed Breed, Wola East
('b1000000-0000-0000-0000-000000000020',
 'a1000000-0000-0000-0000-000000000020',
 'Toffi', 'dog', 'Mixed Breed', 15, 'male',
 'I''m Toffi and I''m a mystery mix. A little of everything, a lot of love. I''m the plot twist you didn''t know you needed in your life.',
 ARRAY['https://images.dog.ceo/breeds/mix/7a06006cdb04fc9d.jpg'],
 ARRAY['Playful','Curious','Social','Adventurous'],
 ST_GeographyFromText('SRID=4326;POINT(20.9850 52.2350)'),
 'Wola', true)

ON CONFLICT (id) DO NOTHING;
