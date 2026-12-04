// Disposable PostgreSQL. No site environment or network access required.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";

const db = new PGlite();
const author = "00000000-0000-0000-0000-000000000001";
const voter = "00000000-0000-0000-0000-000000000002";
async function as(role, user="") {
  await db.exec("reset role; set role "+role);
  await db.query("select set_config('test.uid',$1,false)",[user]);
}
async function first(sql, args=[]) {return (await db.query(sql,args)).rows[0];}
async function vote(kind,id,choice) {
  await db.query("select account_vote($1,$2,$3)",[kind,id,choice]);
}
async function score(review,resource) {
  const actual=await first("select * from my_karma()");
  assert.deepEqual(Object.values(actual).map(Number),[review,resource,review+resource]);
}
const ratings="overall_rating instructional_clarity workload difficulty assessment_fairness content_clarity support_access value_for_effort enjoyment stress career_relevance learning_value satisfaction".split(" ");
try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role; create schema auth;
    create table auth.users(id uuid primary key, created_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
    create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
    create table universities(id uuid primary key,slug text); create table units(id uuid primary key,code text,university_id uuid);
    create table reviews(id uuid primary key default gen_random_uuid(),unit_id uuid,${ratings.map(k=>k+" numeric").join(",")},
      review_text text,study_tips text,grade_received text,semester text,year int,display_name text,is_anonymous boolean,
      verification_type text,verification_file_url text,is_verified boolean,status text,review_code text,created_at timestamptz default now(),like_count int default 0,dislike_count int default 0);
    create table resources(id uuid primary key default gen_random_uuid(), unit_code text,university_slug text,title text,
      description text,resource_type text,resource_category text,content text,file_name text,file_url text,submitter_name text,
      submitter_email text,like_count int,dislike_count int,is_approved boolean);
  `);
  await db.query("insert into auth.users values ($1),($2)",[author,voter]);
  for(const file of ["20261130_night_desk_accounts.sql","20261130000100_account_votes.sql","20261201000100_contributor_karma.sql","20261201000200_saved_resources.sql"])
    await db.exec(await readFile(new URL("../supabase/migrations/"+file,import.meta.url),"utf8"));
  await as("service_role");
  const {id:review}=await first("select insert_student_review($1,$2) as id",[author,{display_name:"Anonymous Student",is_anonymous:true}]);
  const {id:resource}=await first("select insert_student_resource($1,$2) as id",[author,{title:"Revision notes",resource_type:"file",submitter_name:"Anonymous Student"}]);
  await assert.rejects(first("select insert_student_resource($1,'{}')",["00000000-0000-0000-0000-000000000099"]));
  await db.exec("reset role");
  assert.equal((await first("select count(*)::int as n from resources")).n,1);
  // Unowned legacy/guest submissions must never be claimed through a matching name.
  await db.exec("insert into reviews(display_name,status,like_count) values('Anonymous Student','approved',70); insert into resources(submitter_name,is_approved,like_count) values('Anonymous Student',true,50)");
  await as("authenticated",author); await score(0,0);
  await assert.rejects(first("select * from nightdesk_private.resource_owners"));
  await assert.rejects(first("select insert_student_resource($1,'{}')",[author]));
  await db.exec("reset role");await db.query("update reviews set status='approved' where id=$1",[review]);await db.query("update resources set is_approved=true where id=$1",[resource]);
  // Bookmarks are private and retries preserve a single entry.
  await as("authenticated",author);
  await db.query("select set_resource_saved($1,true)",[resource]);
  await db.query("select set_resource_saved($1,true)",[resource]);
  assert.deepEqual((await db.query("select id from my_saved_resources()")).rows,[{id:resource}]);
  await as("authenticated",voter);
  assert.equal((await db.query("select * from my_saved_resources()")).rows.length,0);
  await db.query("select set_resource_saved($1,false)",[resource]);
  await as("authenticated",author);
  assert.equal((await db.query("select * from my_saved_resources()")).rows.length,1);
  await db.query("select set_resource_saved($1,false)",[resource]);
  assert.equal((await db.query("select * from my_saved_resources()")).rows.length,0);
  await db.query("select set_resource_saved($1,true)",[resource]);
  await as("authenticated",voter);await vote("reviews",review,"like");await vote("resources",resource,"like");await vote("resources",resource,"like");await score(0,0);
  await as("authenticated",author);await score(1,2);
  await as("authenticated",voter);await vote("resources",resource,"dislike");
  // Upgrade a database with real vote counts and saved resources already in it.
  await as("authenticated",author);await score(1,-2);
  await db.exec("reset role");
  await db.exec(await readFile(new URL("../supabase/migrations/20261201000300_half_weight_unhelpful_credits.sql",import.meta.url),"utf8"));
  await as("authenticated",author);await score(1,-1);
  await as("authenticated",voter);await vote("reviews",review,"dislike");await vote("reviews",review,"dislike");
  await as("authenticated",author);await score(-0.5,-1);
  await as("authenticated",voter);await vote("resources",resource,"like");
  await as("authenticated",author);await score(-0.5,2);
  await as("authenticated",voter);await score(0,0);await vote("reviews",review,"like");
  await db.exec("reset role");await db.query("update resources set is_approved=false where id=$1",[resource]);
  await as("authenticated",author);await score(1,0);
  assert.equal((await db.query("select * from my_saved_resources()")).rows.length,0);
  await assert.rejects(db.query("select set_resource_saved($1,true)",[resource]));

  await as("authenticated",voter);await vote("reviews",review,"remove_like");
  await as("authenticated",author);await score(0,0);
  await db.exec("reset role");await db.query("delete from resources where id=$1",[resource]);
  assert.equal((await first("select count(*)::int as n from nightdesk_private.resource_owners")).n,0);
  // Same unit code at two campuses is two independently saveable targets.
  await db.exec(await readFile(new URL("../supabase/migrations/20261201000400_saved_units.sql",import.meta.url),"utf8"));
  await db.exec("insert into universities values(gen_random_uuid(),'uwa'),(gen_random_uuid(),'usyd'); insert into units select gen_random_uuid(),'TEST1001',id from universities");
  await as("authenticated",author);
  await db.exec("select set_unit_saved('uwa','TEST1001',true); select set_unit_saved('uwa','TEST1001',true); select set_unit_saved('usyd','TEST1001',true)");
  assert.deepEqual((await db.query("select university_slug from my_saved_units() order by university_slug")).rows,[{university_slug:"usyd"},{university_slug:"uwa"}]);
  await as("authenticated",voter);
  assert.equal((await db.query("select * from my_saved_units()")).rows.length,0);
  await db.exec("select set_unit_saved('uwa','TEST1001',false)");
  await as("authenticated",author);
  await db.exec("select set_unit_saved('usyd','TEST1001',false)");
  assert.deepEqual((await db.query("select university_slug from my_saved_units()")).rows,[{university_slug:"uwa"}]);
  await assert.rejects(db.exec("select set_unit_saved('uwa','UNKNOWN',true)"));
  await assert.rejects(db.exec("select * from nightdesk_private.saved_units"));
  await score(0,0);
  await db.exec("reset role; delete from units");
  assert.equal((await first("select count(*)::int as n from nightdesk_private.saved_units")).n,0);
  await as("anon");await assert.rejects(first("select * from my_karma()"));
  await assert.rejects(first("select * from my_saved_resources()"));
  await assert.rejects(db.query("select set_resource_saved($1,true)",[resource]));
  await assert.rejects(db.exec("select * from my_saved_units()"));
  await assert.rejects(db.exec("select set_unit_saved('uwa','TEST1001',true)"));
  // Public column grants: private review/resource fields are hidden from client roles.
  await db.exec("reset role; alter table reviews add column updated_at timestamptz default now(); alter table resources add column created_at timestamptz default now()");
  await db.exec(await readFile(new URL("../supabase/migrations/20261202000100_public_column_grants.sql",import.meta.url),"utf8"));
  for (const role of ["anon","authenticated"]) {
    await as(role, role==="authenticated"?author:"");
    await db.query("select id,review_text,display_name,like_count,status from reviews");
    await db.query("select id,title,file_url,submitter_name,is_approved from resources");
    for (const sql of ["select review_code from reviews","select verification_file_url from reviews","select * from reviews","select submitter_email from resources"])
      await assert.rejects(db.query(sql), sql+" should be denied for "+role);
  }
  // Public author Credits: exact for named reviews, rounded tier for anonymous, nothing for guests.
  await db.exec("reset role");
  await db.exec(await readFile(new URL("../supabase/migrations/20261202000200_public_credits_and_extra_universities.sql",import.meta.url),"utf8"));
  await as("service_role");
  const {id:named}=await first("select insert_student_review($1,$2) as id",[author,{display_name:"author_one",is_anonymous:false}]);
  await db.exec("reset role");
  await db.query("update reviews set status='approved', like_count=31, dislike_count=2 where id=$1",[named]);
  const guest=(await first("select id from reviews where review_code is null and id<>$1 and id<>$2 limit 1",[named,review])).id;
  await as("anon");
  const shown=Object.fromEntries((await db.query("select * from review_author_credits($1)",[[named,review,guest]])).rows.map(r=>[r.review_id,r]));
  assert.equal(Number(shown[named].credits),30); assert.equal(shown[named].credit_tier,null);
  assert.equal(shown[review].credits,null); assert.equal(shown[review].credit_tier,25);
  assert.equal(shown[guest],undefined);
  await assert.rejects(db.query("select nightdesk_private.owner_credits($1)",[author]));
  // Extra universities: own profile only, known campuses only.
  await as("authenticated",author);
  await db.query("insert into student_profiles(user_id,username,university_slug,other_universities) values($1,'author_one','usyd','{uwa}')",[author]);
  await db.query("update student_profiles set other_universities='{uwa,uoa}' where user_id=$1",[author]);
  await assert.rejects(db.query("update student_profiles set other_universities='{harvard}' where user_id=$1",[author]));
  await as("authenticated",voter);
  assert.equal((await db.query("select * from student_profiles")).rows.length,0);
  // Username changes: 14-day lock, availability check, owned named bylines follow.
  {
    await db.exec("reset role");
    await db.exec(await readFile(new URL("../supabase/migrations/20261203000400_username_changes.sql",import.meta.url),"utf8"));
    await as("authenticated",voter);
    assert.equal((await first("select username_available('Author_One') as ok")).ok,false,"taken, case-insensitive");
    assert.equal((await first("select username_available('fresh_name') as ok")).ok,true);
    assert.equal((await first("select username_available('no spaces') as ok")).ok,false);
    await as("authenticated",author);
    assert.equal((await first("select username_available('author_one') as ok")).ok,true,"own name is free to keep");
    // Just chosen: locked for 14 days, even if the browser sends an old timestamp.
    await assert.rejects(db.query("update student_profiles set username='renamed_one' where user_id=$1",[author]),/username_locked/);
    await assert.rejects(db.query("update student_profiles set username_changed_at=now()-interval '30 days' where user_id=$1",[author]));
    await db.query("update student_profiles set university_slug='uwa' where user_id=$1",[author]);
    await db.exec("reset role");
    await db.query("update student_profiles set username_changed_at=now()-interval '15 days' where user_id=$1",[author]);
    await db.query("insert into reviews(display_name,is_anonymous,status) values('author_one',false,'approved')");
    await as("authenticated",author);
    await db.query("update student_profiles set username='renamed_one' where user_id=$1",[author]);
    await assert.rejects(db.query("update student_profiles set username='renamed_two' where user_id=$1",[author]),/username_locked/);
    await db.exec("reset role");
    assert.equal((await first("select display_name from reviews where id=$1",[named])).display_name,"renamed_one","owned named byline follows");
    assert.equal((await first("select count(*)::int n from reviews where display_name='author_one'")).n,1,"unowned matching byline untouched");
    assert.equal((await first("select display_name from reviews where id=$1",[review])).display_name,"Anonymous Student");
    await db.query("update student_profiles set username_changed_at=now()-interval '15 days' where user_id=$1",[author]);
    await db.query("update student_profiles set username='author_one', university_slug='usyd' where user_id=$1",[author]);
    await db.query("update reviews set display_name='author_one' where id=$1",[named]);
    await db.query("delete from reviews where display_name='author_one' and id<>$1",[named]);
    console.log("Username changes passed: 14-day lock, server-set timestamp, availability, owned bylines only.");
  }
  console.log("Public Credits passed: named exact, anonymous tier, guest hidden, private helper. Column grants and extra universities passed.");
  // Guest votes: one current vote per IP hash per item, shared counts with account votes.
  await db.exec("reset role");
  await db.exec(await readFile(new URL("../supabase/migrations/20261202000300_guest_votes.sql",import.meta.url),"utf8"));
  const ipA="a".repeat(64), ipB="b".repeat(64);
  const counts=async()=>{await db.exec("reset role"); return first("select like_count as l, dislike_count as d from reviews where id=$1",[named]);};
  const before=await counts();
  await as("service_role");
  const gv=(ip,action)=>first("select guest_vote($1,'reviews',$2,$3) as r",[ip,named,action]);
  await gv(ipA,"like"); await gv(ipA,"like"); // retry is idempotent
  assert.deepEqual(await counts(),{l:before.l+1,d:before.d});
  await as("service_role"); await gv(ipA,"dislike"); // switching moves the single vote
  assert.deepEqual(await counts(),{l:before.l,d:before.d+1});
  await as("service_role"); await gv(ipB,"like"); // another IP is another vote
  assert.deepEqual(await counts(),{l:before.l+1,d:before.d+1});
  await as("service_role"); assert.equal((await gv(ipA,"read")).r.choice,"dislike");
  await assert.rejects(gv("not-a-hash","like"));
  await as("authenticated",voter); await vote("reviews",named,"like"); // account votes still add on top
  assert.deepEqual(await counts(),{l:before.l+2,d:before.d+1});
  for (const role of ["anon","authenticated"]) {
    await as(role, role==="authenticated"?voter:"");
    await assert.rejects(first("select guest_vote($1,'reviews',$2,'like')",[ipA,named]), "guest_vote must be server-only");
    await assert.rejects(first("select * from nightdesk_private.guest_votes"));
  }
  console.log("Guest votes passed: one per IP hash, idempotent retries, switching, shared counts, server-only access.");
  // Exact overall score: simulate the original half-star rounding trigger, then apply the fix.
  await db.exec("reset role");
  await db.exec(`create function public.legacy_round_overall() returns trigger language plpgsql as $f$
    begin new.overall_rating := round(((new.instructional_clarity+new.workload+new.difficulty+new.assessment_fairness+new.content_clarity+new.support_access+new.value_for_effort+new.enjoyment+new.stress+new.career_relevance+new.learning_value+new.satisfaction)/12.0)*2)/2; return new; end $f$;
    create trigger calc_overall before insert or update on public.reviews for each row execute function public.legacy_round_overall();`);
  const twelve=[4,3.5,3,4,4.5,3.5,4,3,4,4.5,4,4]; // true average 3.8333 → 7.7/10
  const dimCols=ratings.slice(1);
  const insertReview=async()=>first(`insert into reviews(${dimCols.join(",")},status) values(${dimCols.map((_,i)=>"$"+(i+1)).join(",")},'approved') returning id, overall_rating`, twelve);
  const legacy=await insertReview();
  assert.equal(Number(legacy.overall_rating), 4, "legacy trigger rounds to the half star");
  await db.exec(await readFile(new URL("../supabase/migrations/20261203000100_exact_overall_rating.sql",import.meta.url),"utf8"));
  assert.equal(Number((await first("select overall_rating from reviews where id=$1",[legacy.id])).overall_rating), 3.833, "existing reviews are recalculated");
  assert.equal(Number((await insertReview()).overall_rating), 3.833, "new reviews keep 3 decimals");
  console.log("Exact overall score passed: overrides half-star rounding for new and existing reviews.");
  // Votes with a legacy trigger that calls an unqualified helper (as the original site's may).
  {
    await db.exec("reset role");
    await db.exec(`create function public.legacy_touch() returns int language sql as $f$select 1$f$;
      create function public.legacy_vote_trigger() returns trigger language plpgsql as $f$
        begin perform legacy_touch(); return new; end $f$;
      create trigger legacy_vote_touch before update on public.reviews for each row execute function public.legacy_vote_trigger();`);
    const target=(await first("select id from reviews where status='approved' and unit_id is null limit 1")).id;
    await as("authenticated",voter);
    await assert.rejects(vote("reviews",target,"like"), "empty search_path breaks unqualified trigger helpers");
    await db.exec("reset role");
    await db.exec(await readFile(new URL("../supabase/migrations/20261203000300_vote_search_path.sql",import.meta.url),"utf8"));
    await as("authenticated",voter);
    await vote("reviews",target,"like");
    await vote("reviews",target,"remove_like");
    await db.exec("reset role");
    await db.exec("drop trigger legacy_vote_touch on public.reviews");
    console.log("Vote search_path passed: votes work when a legacy trigger calls an unqualified helper.");
  }
  // Stored statistics: totals follow inserts, approval, moves and deletes, not votes.
  {
    await db.exec("reset role");
    const uniA="10000000-0000-0000-0000-00000000000a", uniB="10000000-0000-0000-0000-00000000000b";
    const unitA="20000000-0000-0000-0000-00000000000a", unitB="20000000-0000-0000-0000-00000000000b";
    await db.query("insert into universities values ($1,'usyd'),($2,'uwa')",[uniA,uniB]);
    await db.query("insert into units values ($1,'PHYS1001',$2),($3,'PHYS1001-UWA',$4)",[unitA,uniA,unitB,uniB]);
    const before=await first("select count(*)::int as n from reviews where unit_id=$1 and status='approved'",[unitA]);
    const approved=await first(`insert into reviews(unit_id,${dimCols.join(",")},status) values($1,${dimCols.map((_,i)=>"$"+(i+2)).join(",")},'approved') returning id`,[unitA,...twelve]);
    await db.exec(await readFile(new URL("../supabase/migrations/20261203000200_stored_statistics.sql",import.meta.url),"utf8"));
    const uni=async slug=>first("select review_count::int r, resource_count::int s, test_resource_count::int t, study_resource_count::int g from university_stats where university_slug=$1",[slug]);
    assert.equal((await uni("usyd")).r, before.n+1, "backfill counts existing approved reviews");
    const pending=await first(`insert into reviews(unit_id,${dimCols.join(",")},status) values($1,${dimCols.map((_,i)=>"$"+(i+2)).join(",")},'pending') returning id`,[unitA,...twelve]);
    assert.equal((await uni("usyd")).r, before.n+1, "pending reviews are not counted");
    await db.query("update reviews set status='approved' where id=$1",[pending.id]);
    assert.equal((await uni("usyd")).r, before.n+2, "approval updates the total");
    const unitRow=await first("select review_count::int n, round(avg_overall,3)::float o from unit_review_stats where unit_id=$1",[unitA]);
    assert.deepEqual(unitRow,{n:before.n+2,o:3.833});
    const stamp=(await first("select updated_at from unit_review_stats where unit_id=$1",[unitA])).updated_at;
    await db.query("update reviews set like_count=like_count+1 where id=$1",[pending.id]);
    assert.equal(String((await first("select updated_at from unit_review_stats where unit_id=$1",[unitA])).updated_at), String(stamp), "votes don't recount");
    await db.query("update reviews set unit_id=$1 where id=$2",[unitB,pending.id]);
    assert.equal((await uni("usyd")).r, before.n+1); assert.equal((await uni("uwa")).r, 1, "moving a review moves its count");
    await db.query("delete from reviews where id=$1",[approved.id]);
    assert.equal((await uni("usyd")).r, before.n);
    await db.query("insert into resources(unit_code,university_slug,resource_category,is_approved) values ('PHYS1001-UWA','uwa','exams',true),('PHYS1001-UWA','uwa','general_notes',true),('PHYS1001-UWA','uwa','exams',false)");
    assert.deepEqual(await uni("uwa"),{r:1,s:2,t:1,g:1}, "resources counted by category, unapproved excluded");
    await db.query("update resources set is_approved=true where is_approved=false and university_slug='uwa'");
    assert.equal((await uni("uwa")).s, 3);
    await as("anon");
    assert.equal((await first("select count(*)::int n from university_stats")).n >= 2, true, "public can read totals");
    await assert.rejects(db.query("update university_stats set review_count=999"), "public cannot change totals");
    await assert.rejects(db.query("select refresh_university_stats('uwa')"), "refresh functions are private");
    await db.exec("reset role");
    console.log("Stored statistics passed: backfill, approval, moves, deletes, resources by category, votes ignored, read-only public access.");
  }
  // Approval bonus and contribution counts.
  {
    await db.exec("reset role");
    const bonus=await readFile(new URL("../supabase/migrations/20261204000100_approval_credits.sql",import.meta.url),"utf8");
    await db.exec(bonus); await db.exec(bonus);
    const student="00000000-0000-0000-0000-000000000003";
    await db.query("insert into auth.users values ($1)",[student]);
    await as("service_role");
    const {id:r1}=await first("select insert_student_review($1,$2) as id",[student,{display_name:"Anonymous Student",is_anonymous:true}]);
    const {id:s1}=await first("select insert_student_resource($1,$2) as id",[student,{unit_code:"PHYS1001",university_slug:"usyd",title:"Notes",resource_type:"file",resource_category:"exams",submitter_name:"Anonymous Student"}]);
    const counts=async()=>Object.values(await first("select * from my_contribution_counts()"));
    await as("authenticated",student); await score(0,0); assert.deepEqual(await counts(),[1,0,1,0]);
    await db.exec("reset role");
    await db.query("update reviews set status='approved' where id=$1",[r1]);
    await db.query("update resources set is_approved=true where id=$1",[s1]);
    await as("authenticated",student); await score(5,10); assert.deepEqual(await counts(),[1,1,1,1]);
    await db.exec("reset role");
    assert.equal(Number((await first("select nightdesk_private.owner_credits($1) as c",[student])).c),15);
    await db.query("update reviews set status='rejected' where id=$1",[r1]);
    await as("authenticated",student); await score(0,10); assert.deepEqual(await counts(),[1,0,1,1]);
    await as("anon"); await assert.rejects(first("select * from my_contribution_counts()"));
    await db.exec("reset role");
    console.log("Approval Credits passed: +5 review, +10 resource, removed on rejection, private counts.");
  }
  console.log("Saved units passed: campus identity, duplicate saves, account isolation, removal and guest access.");
  console.log("Saved resources passed: account isolation, safe retries, removal, approval and guest access.");
  console.log("Credits passed: private ownership, atomic insert, guest isolation, weighted votes, retries, switching, moderation and deletion.");
} finally {await db.close();}
