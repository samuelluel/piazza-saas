const express = require('express');
const router = express.Router();

const Post = require('../models/Post');
const verifyToken = require('../middleware/verifyToken');
const { createPostValidation } = require('../validations/validation');

// CREATEE
router.post('/', verifyToken, async (req, res) => {
  const { error } = createPostValidation(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try{
    const post = new Post({
      ownerName: req.user.username,
      title: req.body.title,
      body: req.body.body,
      topics: req.body.topics,
      expiresAt: req.body.expiresAt
    });
    const saved = await post.save();
    res.status(201).json(saved);
  }catch(err){
    res.status(500).json({ message: err.message });
  }
});


router.get('/', verifyToken, async (_req, res) => {
  try{
    const posts = await Post.find();
    await Promise.all(posts.map(p => { p.refreshStatus(); return p.save(); }));
    res.json(posts);
  }catch(err){
    res.status(500).json({ message: err.message });
  }
});

// LIKE
router.put('/like/:id', verifyToken, async (req, res) => {
  try{
    const p = await Post.findById(req.params.id);
    if(!p) return res.status(404).json({ message: 'Post not found' });

    p.refreshStatus();
    if(p.status === 'Expired') return res.status(400).json({ message: 'Post expired' });

    const u = req.user.username;
    if(p.ownerName === u) return res.status(400).json({ message: 'Owner cannot like' });
    if(p.likedBy.includes(u)) return res.status(400).json({ message: 'Already liked' });

    p.likedBy.push(u);
    p.likes += 1;

    if(p.dislikedBy.includes(u)){
      p.dislikedBy.pull(u);
      p.dislikes -= 1;
    }
    await p.save();
    res.json({ likes: p.likes, dislikes: p.dislikes });
  }catch(err){
    res.status(500).json({ message: err.message });
  }
});

// DISLIKE
router.put('/dislike/:id', verifyToken, async (req, res) => {
  try{
    const p = await Post.findById(req.params.id);
    if(!p) return res.status(404).json({ message: 'Post not found' });

    p.refreshStatus();
    if(p.status === 'Expired') return res.status(400).json({ message: 'Post expired' });

    const u = req.user.username;
    if(p.ownerName === u) return res.status(400).json({ message: 'Owner cannot dislike' });
    if(p.dislikedBy.includes(u)) return res.status(400).json({ message: 'Already disliked' });

    p.dislikedBy.push(u);
    p.dislikes += 1;

    if(p.likedBy.includes(u)){
      p.likedBy.pull(u);
      p.likes -= 1;
    }
    await p.save();
    res.json({ likes: p.likes, dislikes: p.dislikes });
  }catch(err){
    res.status(500).json({ message: err.message });
  }
});

// DELETE but only owner should use
router.delete('/:id', verifyToken, async (req, res) => {
  try{
    const p = await Post.findById(req.params.id);
    if(!p) return res.status(404).json({ message: 'Post not found' });
    if(p.ownerName !== req.user.username) return res.status(403).json({ message: 'Not allowed' });

    await p.deleteOne();
    res.json({ message: 'Post deleted' });
  }catch(err){
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;