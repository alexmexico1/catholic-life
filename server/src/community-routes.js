// Community API routes. Mount with: app.use('/api/community', communityRouter(pool, authenticate));
import { Router } from 'express';

export default function communityRouter(pool, authenticate) {
  const router = Router();
  router.use(authenticate);

  router.get('/posts', async (req, res) => {
    const category = String(req.query.category || 'all');
    const values = [req.user.userId];
    let where = '';
    if (category !== 'all') { values.push(category); where = 'WHERE p.category = $2'; }
    try {
      const result = await pool.query(`
        SELECT p.id,p.category,p.body,p.created_at,u.full_name,
          (SELECT COUNT(*)::int FROM community_comments c WHERE c.post_id=p.id) AS comment_count,
          (SELECT COUNT(*)::int FROM community_reactions r WHERE r.post_id=p.id) AS reaction_count,
          EXISTS(SELECT 1 FROM community_reactions r WHERE r.post_id=p.id AND r.user_id=$1) AS reacted_by_me
        FROM community_posts p JOIN users u ON u.id=p.user_id ${where}
        ORDER BY p.created_at DESC LIMIT 50`, values);
      res.json({ posts: result.rows });
    } catch (e) { console.error('Community feed:', e.message); res.status(500).json({ error: 'Could not load community posts.' }); }
  });

  router.post('/posts', async (req, res) => {
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    const category = String(req.body?.category || 'general');
    const allowed = ['general','faith','evangelism','mass','prayer','question'];
    if (!body || body.length > 5000 || !allowed.includes(category)) return res.status(400).json({ error: 'Enter a post (up to 5,000 characters) and choose a valid category.' });
    try {
      const result = await pool.query('INSERT INTO community_posts(user_id,category,body) VALUES($1,$2,$3) RETURNING id,category,body,created_at', [req.user.userId,category,body]);
      res.status(201).json({ post: result.rows[0] });
    } catch (e) { console.error('Create community post:', e.message); res.status(500).json({ error: 'Could not publish your post.' }); }
  });

  router.get('/posts/:id/comments', async (req,res) => {
    try {
      const result = await pool.query(`SELECT c.id,c.post_id,c.parent_id,c.body,c.created_at,u.full_name FROM community_comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=$1 ORDER BY c.created_at ASC LIMIT 200`, [req.params.id]);
      res.json({ comments: result.rows });
    } catch(e) { res.status(500).json({ error: 'Could not load comments.' }); }
  });

  router.post('/posts/:id/comments', async (req,res) => {
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    const parentId = req.body?.parent_id || null;
    if (!body || body.length > 2000) return res.status(400).json({ error: 'Enter a comment of up to 2,000 characters.' });
    try {
      const post = await pool.query('SELECT id FROM community_posts WHERE id=$1',[req.params.id]);
      if (!post.rowCount) return res.status(404).json({ error: 'Post not found.' });
      if (parentId) {
        const parent = await pool.query('SELECT id FROM community_comments WHERE id=$1 AND post_id=$2',[parentId,req.params.id]);
        if (!parent.rowCount) return res.status(400).json({ error: 'Reply target is invalid.' });
      }
      const result = await pool.query('INSERT INTO community_comments(post_id,user_id,parent_id,body) VALUES($1,$2,$3,$4) RETURNING id,post_id,parent_id,body,created_at',[req.params.id,req.user.userId,parentId,body]);
      res.status(201).json({ comment: result.rows[0] });
    } catch(e) { console.error('Create comment:',e.message); res.status(500).json({ error: 'Could not add your comment.' }); }
  });

  router.post('/posts/:id/react', async (req,res) => {
    const reaction = String(req.body?.reaction || 'like');
    if (!['like','pray','amen'].includes(reaction)) return res.status(400).json({ error: 'Invalid reaction.' });
    try {
      const result = await pool.query(`INSERT INTO community_reactions(post_id,user_id,reaction) SELECT id,$2,$3 FROM community_posts WHERE id=$1 ON CONFLICT(post_id,user_id) DO UPDATE SET reaction=EXCLUDED.reaction RETURNING post_id,reaction`,[req.params.id,req.user.userId,reaction]);
      if (!result.rowCount) return res.status(404).json({ error: 'Post not found.' });
      res.json({ reaction: result.rows[0] });
    } catch(e) { res.status(500).json({ error: 'Could not save your reaction.' }); }
  });

  router.delete('/posts/:id/react', async (req,res) => {
    try { await pool.query('DELETE FROM community_reactions WHERE post_id=$1 AND user_id=$2',[req.params.id,req.user.userId]); res.json({ removed: true }); }
    catch(e) { res.status(500).json({ error: 'Could not remove your reaction.' }); }
  });

  router.get('/groups', async (_req,res) => {
    try {
      const result = await pool.query(`SELECT g.id,g.name,g.description,g.category,g.country,g.parish,g.visibility,g.created_at,u.full_name AS creator_name,(SELECT COUNT(*)::int FROM community_group_members m WHERE m.group_id=g.id AND m.status='active') AS member_count FROM community_groups g JOIN users u ON u.id=g.creator_id WHERE g.status='active' AND (g.visibility='public' OR EXISTS(SELECT 1 FROM community_group_members m WHERE m.group_id=g.id AND m.user_id=$1 AND m.status='active')) ORDER BY g.created_at DESC LIMIT 100`,[_req.user.userId]);
      res.json({ groups: result.rows });
    } catch(e) { console.error('Groups:',e.message); res.status(500).json({ error: 'Could not load groups.' }); }
  });

  router.post('/groups', async (req,res) => {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const category = String(req.body?.category || 'general').trim();
    const visibility = req.body?.visibility === 'private' ? 'private' : 'public';
    const country = String(req.body?.country || '').trim().slice(0,100) || null;
    const parish = String(req.body?.parish || '').trim().slice(0,160) || null;
    if (name.length < 3 || name.length > 100 || description.length > 1000) return res.status(400).json({ error: 'Group name must be 3–100 characters and description no more than 1,000 characters.' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const created = await client.query(`INSERT INTO community_groups(creator_id,name,description,category,country,parish,visibility,status) VALUES($1,$2,$3,$4,$5,$6,$7,'pending_review') RETURNING *`,[req.user.userId,name,description,category,country,parish,visibility]);
      await client.query(`INSERT INTO community_group_members(group_id,user_id,role,status) VALUES($1,$2,'owner','active')`,[created.rows[0].id,req.user.userId]);
      await client.query('COMMIT');
      res.status(201).json({ group: created.rows[0], message: 'Your group has been submitted for Catholic Life review.' });
    } catch(e) { await client.query('ROLLBACK'); console.error('Create group:',e.message); res.status(500).json({ error: 'Could not create your group.' }); }
    finally { client.release(); }
  });

  router.post('/groups/:id/join', async (req,res) => {
    try {
      const group = await pool.query('SELECT id,visibility,status FROM community_groups WHERE id=$1',[req.params.id]);
      if (!group.rowCount || group.rows[0].status !== 'active') return res.status(404).json({ error: 'Group is unavailable.' });
      const status = group.rows[0].visibility === 'private' ? 'pending' : 'active';
      await pool.query(`INSERT INTO community_group_members(group_id,user_id,role,status) VALUES($1,$2,'member',$3) ON CONFLICT(group_id,user_id) DO NOTHING`,[req.params.id,req.user.userId,status]);
      res.json({ joined: status === 'active', request_pending: status === 'pending' });
    } catch(e) { res.status(500).json({ error: 'Could not join this group.' }); }
  });

  router.post('/reports', async (req,res) => {
    const targetType = String(req.body?.target_type || '');
    const targetId = Number(req.body?.target_id);
    const reason = String(req.body?.reason || '').trim().slice(0,60);
    const details = String(req.body?.details || '').trim().slice(0,1000);
    if (!['post','comment','group'].includes(targetType) || !Number.isInteger(targetId) || targetId < 1 || !reason) return res.status(400).json({ error: 'Select content and provide a report reason.' });
    try {
      await pool.query('INSERT INTO community_reports(reporter_id,target_type,target_id,reason,details) VALUES($1,$2,$3,$4,$5)',[req.user.userId,targetType,targetId,reason,details]);
      res.status(201).json({ submitted: true, message: 'Your report has been sent to the moderation team.' });
    } catch(e) { res.status(500).json({ error: 'Could not submit your report.' }); }
  });
  return router;
}
