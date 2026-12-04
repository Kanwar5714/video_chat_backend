-- Seed CCET and interest catalog

insert into public.colleges (name, slug, email_domain)
values (
  'Chandigarh College of Engineering and Technology',
  'ccet',
  'ccet.ac.in'
)
on conflict (email_domain) do nothing;

insert into public.interests (slug, label, category) values
  ('programming', 'Programming and software development', 'Tech'),
  ('ai', 'Artificial Intelligence', 'Tech'),
  ('gaming', 'Gaming', 'Entertainment'),
  ('cricket', 'Cricket', 'Sports'),
  ('football', 'Football', 'Sports'),
  ('badminton', 'Badminton', 'Sports'),
  ('music', 'Music', 'Arts'),
  ('movies', 'Movies', 'Entertainment'),
  ('travelling', 'Travelling', 'Lifestyle'),
  ('photography', 'Photography', 'Arts'),
  ('motorcycles', 'Motorcycles', 'Lifestyle'),
  ('startups', 'Startups', 'Career'),
  ('entrepreneurship', 'Entrepreneurship', 'Career'),
  ('reading', 'Reading', 'Lifestyle'),
  ('fitness', 'Fitness', 'Sports'),
  ('technology', 'Technology', 'Tech'),
  ('robotics', 'Robotics', 'Tech'),
  ('hackathons', 'Hackathons', 'Tech'),
  ('design', 'Design and creativity', 'Arts')
on conflict (slug) do nothing;
