const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');



const createTransporter = () => 
{
  return nodemailer.createTransport(
  {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const loadTemplate = (templateName, variables = {}) => 
{
  const templatePath = path.join(__dirname, '..', 'templates', 'emails', templateName);
  let html = fs.readFileSync(templatePath, 'utf-8');

  for (const key in variables) 
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), variables[key] || '');

  return html;
};

const sendWelcomeEmail = async (user) => 
{
  const transporter = createTransporter();
  const html = loadTemplate('welcome.html', 
  {
    userName: user.name,
    userEmail: user.email,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  });

  await transporter.sendMail(
  {
    from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
    to: user.email,
    subject: 'Welcome to Our Blog!',
    html,
  });
};

const sendPasswordResetEmail = async (user, resetToken) => 
{
  const transporter = createTransporter();
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  const html = loadTemplate('passwordReset.html', 
  {
    userName: user.name,
    resetUrl,
    expiryMinutes: '15',
  });

  await transporter.sendMail(
  {
    from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
    to: user.email,
    subject: 'Password Reset Request',
    html,
  });
};

const sendPasswordResetConfirmation = async (user) => 
{
  const transporter = createTransporter();
  const html = loadTemplate('passwordResetConfirmation.html', 
  {
    userName: user.name,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  });

  await transporter.sendMail(
  {
    from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
    to: user.email,
    subject: 'Your Password Has Been Reset',
    html,
  });
};

const sendCommentNotification = async (postAuthor, commenter, post, comment) => 
{
  const transporter = createTransporter();
  const postUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/posts/${post._id}`;
  const html = loadTemplate('commentNotification.html', 
  {
    postAuthorName: postAuthor.name,
    commenterName: commenter.name,
    postTitle: post.title,
    commentContent: comment.content.substring(0, 100),
    postUrl,
  });

  await transporter.sendMail(
  {
    from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
    to: postAuthor.email,
    subject: `${commenter.name} commented on your post`,
    html,
  });
};

const sendReplyNotification = async (commentAuthor, replier, comment, reply) => 
{
  const transporter = createTransporter();
  const postUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/posts/${comment.postId}`;
  const html = loadTemplate('replyNotification.html', 
  {
    commentAuthorName: commentAuthor.name,
    replierName: replier.name,
    commentContent: comment.content.substring(0, 50),
    replyContent: reply.content.substring(0, 100),
    postUrl,
  });

  await transporter.sendMail(
  {
    from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
    to: commentAuthor.email,
    subject: `${replier.name} replied to your comment`,
    html,
  });
};

module.exports = { sendWelcomeEmail, sendPasswordResetEmail, sendPasswordResetConfirmation, sendCommentNotification, sendReplyNotification };
