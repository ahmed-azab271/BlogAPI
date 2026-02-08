const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: String, required: true },
    tags: [String],
    status: { type: String, enum: ['draft', 'published', 'scheduled'], default: 'draft' },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    likes: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    images: [String]
},{ timestamps: true });

postSchema.index({ userId: 1 });
postSchema.index({ status: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ title: 'text', content: 'text' });


const Post = mongoose.model("Post",postSchema)

module.exports = Post;