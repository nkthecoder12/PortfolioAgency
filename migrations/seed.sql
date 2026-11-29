-- Optional LOCAL fixture. Never apply to the live lead database.
INSERT OR IGNORE INTO leads
(ref,fingerprint,request_key,created_at,updated_at,full_name,company,email,phone,country,industry,size,service,problem,budget,preference,timeline,additional,detail,consent_at,locale,zone)
VALUES
('SAMPLE-LOCAL-ONLY','local-fixture','local-fixture',datetime('now'),datetime('now'),'Sample Operator','Demonstration Company','fixture@example.invalid','','Kuwait','HVAC','1–10','Business automation','Illustrative enquiry about reducing repeated service booking entries.','Still exploring','Email','Exploring options','','Simulated local training data',datetime('now'),'en','Asia/Kuwait');
