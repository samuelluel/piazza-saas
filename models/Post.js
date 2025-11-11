const mongoose = require('mongoose');
const allowedTopics = ['Politics','Health','Sport','Tech'];

const CommentSchema = new mongoose.Schema({
  userName: String,
  text: String,
  at: { type:Date, default: Date.now }
},{ _id:false });

const PostSchema = new mongoose.Schema({
  ownerName: String,
  title: String,
  body: String,
  topics: [{ type:String, enum: allowedTopics }],
  createdAt: { type:Date, default: Date.now },
  expiresAt: Date,
  status: { type:String, enum:['Live','Expired'], default:'Live' },
  likes: { type:Number, default:0 },
  dislikes: { type:Number, default:0 },
  likedBy: [String],
  dislikedBy: [String],
  comments: [CommentSchema]
});

PostSchema.methods.refreshStatus = function(){
  this.status = (this.expiresAt && new Date() > this.expiresAt) ? 'Expired':'Live';
};

module.exports = mongoose.model('posts', PostSchema);
module.exports.allowedTopics = allowedTopics;
