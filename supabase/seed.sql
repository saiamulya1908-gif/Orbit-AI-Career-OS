-- ORBIT AI Seed Data (Catalog Tables)
-- Safe to run repeatedly with ON CONFLICT DO UPDATE

INSERT INTO public.career_paths (id, title, domain, summary, riasec_code, last_verified, source_notes)
VALUES
  ('artificial-intelligence', 'Artificial Intelligence', 'Computing & Intelligent Systems', 'Design learning systems, neural models, and trustworthy AI applications.', 'IRC', '2026-11-15', 'Mapped to TSBIE, SBTET Telangana, TGCHE, and NTA public frameworks.'),
  ('software-engineering', 'Software Engineering', 'Computing & Product Systems', 'Architect reliable web, mobile, and distributed cloud applications.', 'ICR', '2026-11-15', 'Mapped to TSBIE, SBTET Telangana, and TGCHE public frameworks.'),
  ('data-science', 'Data Science', 'Analytics & Statistical Modeling', 'Turn noisy real-world datasets into rigorous decisions and forecasts.', 'ICE', '2026-11-15', 'Aligned with TGCHE DOST, EAPCET, and NTA CUET UG frameworks.'),
  ('cybersecurity', 'Cybersecurity', 'Security & Resilient Infrastructure', 'Defend networks, software, and critical data against real-world threats.', 'IRC', '2026-11-15', 'Mapped to Telangana technical education routes.'),
  ('electronics', 'Electronics', 'Hardware, Embedded & VLSI', 'Bridge silicon physics, embedded firmware, and intelligent hardware devices.', 'RIC', '2026-11-15', 'Mapped to SBTET Telangana, TSBIE, and TGCHE engineering pathways.'),
  ('mechanical-engineering', 'Mechanical Engineering', 'Physical Systems, Robotics & Manufacturing', 'Design physical machines, thermal systems, EV powertrains, and robotics.', 'RIC', '2026-11-15', 'Aligned with SBTET Telangana and NCVT ITI trades.'),
  ('civil-engineering', 'Civil Engineering', 'Infrastructure, Smart Cities & Sustainability', 'Engineer resilient structures, water systems, transit, and sustainable cities.', 'RCI', '2026-11-15', 'Aligned with SBTET Telangana and TGCHE admissions.'),
  ('finance', 'Finance', 'Capital Markets, Accounting & Quantitative Economics', 'Analyze valuation, capital allocation, financial risk, and fintech systems.', 'CEI', '2026-11-15', 'Mapped to TSBIE MEC/CEC, TGCHE DOST, and ICAI frameworks.'),
  ('business', 'Business', 'Strategy, Product Management & Operations', 'Lead products, supply chains, growth strategy, and cross-functional teams.', 'ESC', '2026-11-15', 'Aligned with TSBIE, TGCHE DOST/ICET, and NTA frameworks.'),
  ('design', 'Design', 'Product Design, UX & Visual Systems', 'Shape intuitive digital interfaces, human experiences, and physical products.', 'ASI', '2026-11-15', 'Mapped to UCEED, NID DAT, and Telangana design education options.'),
  ('healthcare', 'Healthcare', 'Medicine, Clinical Science & HealthTech', 'Advance clinical care, biomedical innovation, and public health outcomes.', 'SIR', '2026-11-15', 'Mapped to KNRUHS Telangana, TSBIE BiPC, and NTA NEET.'),
  ('research', 'Research', 'Pure Science, Interdisciplinary R&D & Academia', 'Formulate original hypotheses, run rigorous experiments, and expand knowledge.', 'IAR', '2026-11-15', 'Mapped to IISER IAT, NEST, and public research hubs in Telangana.'),
  ('entrepreneurship', 'Entrepreneurship', 'Venture Creation & Innovation', 'Identify urgent real-world problems and build sustainable ventures around them.', 'EAS', '2026-11-15', 'Reflects Telangana innovation ecosystem (T-Hub / T-Works).')
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  domain = EXCLUDED.domain,
  summary = EXCLUDED.summary,
  riasec_code = EXCLUDED.riasec_code,
  last_verified = EXCLUDED.last_verified,
  source_notes = EXCLUDED.source_notes;

INSERT INTO public.opportunities (id, title, organizer, category, eligibility, location, deadline, official_url, summary, tags, source_type, last_verified)
VALUES
  ('opp-sih-junior', 'Smart India Hackathon (Student Innovation Track)', 'Ministry of Education Innovation Cell & AICTE', 'Hackathons', 'School / Diploma / Undergraduate student teams across India', 'National / Nodal Centers (incl. Hyderabad)', '2027-02-15', 'https://www.sih.gov.in', 'National problem-solving hackathon inviting student teams to build prototypes for real challenges.', ARRAY['AI','Software','Hardware'], 'Verified Program', '2026-11-15'),
  ('opp-inspire-manak', 'INSPIRE Awards – MANAK Science & Tech Innovation', 'DST, Govt. of India', 'Competitions', 'Class 6–10 students nominated through recognized Indian schools', 'District, State (Telangana) & National', '2027-01-31', 'https://www.inspireawards-dst.gov.in', 'Encourages original science and technology ideas from school students with prototyping grants.', ARRAY['Class 10','Telangana','Science'], 'Verified Program', '2026-11-15'),
  ('opp-nsp-scholarship', 'National Scholarship Portal (Pre/Post-Matric & Merit Schemes)', 'Government of India / State Welfare Portals', 'Scholarships', 'Eligible school, intermediate, polytechnic & undergraduate students', 'India / Telangana ePASS Portal', '2027-01-20', 'https://scholarships.gov.in', 'Central portal aggregating verified central and state educational scholarships.', ARRAY['Scholarship','Telangana'], 'Verified Program', '2026-11-15'),
  ('opp-gsoc-prep', 'Google Summer of Code — Open-Source Contributor Program', 'Google Open Source', 'Open-source', '18+ students and beginner open-source contributors', 'Remote Worldwide', '2027-03-25', 'https://summerofcode.withgoogle.com', 'Mentored open-source coding program.', ARRAY['Open Source','Python','TypeScript'], 'Verified Program', '2026-11-15'),
  ('opp-devfest-hyd', 'Google Developer Groups (GDG) Community Summit / DevFest', 'GDG Local Chapters (Hyderabad & Global)', 'Conferences', 'Students, developers, and aspiring builders', 'Hyderabad / Regional Chapters', '2027-01-25', 'https://gdg.community.dev', 'Community-run developer conferences featuring Gemini, Cloud, Web, and AI engineering talks.', ARRAY['Conference','Gemini','Community'], 'Verified Program', '2026-11-15')
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  deadline = EXCLUDED.deadline,
  official_url = EXCLUDED.official_url,
  last_verified = EXCLUDED.last_verified;
