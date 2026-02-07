
const nodemailer = require("nodemailer");
const fs = require('fs').promises;
const path = require('path');


const loadTemplate = async (templateName, variables) => {
  const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.html`);
  let template = await fs.readFile(templatePath, 'utf-8');
  
  Object.keys(variables).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    template = template.replace(regex, variables[key] || '');
  });
  
  return template;
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"${process.env.APP_NAME || 'My App'}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
  } catch (error) {
    console.error('Failed to send email:', error);
    throw new Error('Email sending failed');
  }
};

const sendWelcomeEmail = async (user) => {
  const html = await loadTemplate('welcome', {
    name: user.name,
    appLink: process.env.FRONTEND_URL || 'http://localhost:3000'
  });
  
  await sendEmail({
    to: user.email,
    subject: "Welcome to Our App 🎉",
    html
  });
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
  
  const html = await loadTemplate('password-reset', {
    name: user.name,
    resetLink
  });
  
  await sendEmail({
    to: user.email,
    subject: "Password Reset Request 🔒",
    html
  });
};

const sendPasswordResetConfirmation = async (user) => {
  const html = await loadTemplate('password-reset-confirmation', {
    name: user.name
  });
  
  await sendEmail({
    to: user.email,
    subject: "Password Reset Successful ✅",
    html
  });
};

const sendCommentNotification = async (postAuthor, commenter, post, comment) => {
  const html = await loadTemplate('comment-notification', {
    postAuthor: postAuthor.name,
    commenter: commenter.name,
    commentContent: comment.content,
    postTitle: post.title,
    postLink: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/posts/${post._id}`
  });
  
  await sendEmail({
    to: postAuthor.email,
    subject: "New Comment on Your Post 💬",
    html
  });
};

const sendReplyNotification = async (commentAuthor, replier, comment, reply) => {
  const html = await loadTemplate('reply-notification', {
    commentAuthor: commentAuthor.name,
    replier: replier.name,
    replyContent: reply.content,
    commentContent: comment.content,
    commentLink: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/posts/${comment.postId}#comment-${comment._id}`
  });
  
  await sendEmail({
    to: commentAuthor.email,
    subject: "New Reply to Your Comment 💬",
    html
  });
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
  sendCommentNotification,
  sendReplyNotification
};