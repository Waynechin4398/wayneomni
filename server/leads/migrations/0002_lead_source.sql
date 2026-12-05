-- Where a lead came from: the visitor's own answer and the first-touch source tracked in the browser.
ALTER TABLE leads ADD COLUMN heard_from TEXT;
ALTER TABLE leads ADD COLUMN first_touch TEXT;
