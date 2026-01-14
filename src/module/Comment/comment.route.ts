import { Router } from "express";
import commentController from "./comment.controller";
import auth, { UserRole } from "../../middleware/auth";

const rout = Router();



rout.get('/author/:authorId', commentController.getCommentAuthor);
rout.get('/:commentId', commentController.getCommentById);
rout.post('/',auth(UserRole.ADMIN, UserRole.USERS), commentController.createComment);
rout.delete('/:commentId', auth(UserRole.ADMIN, UserRole.USERS), commentController.deleteComment)
rout.patch('/:commentId', auth(UserRole.ADMIN, UserRole.USERS), commentController.updateComment);
rout.patch('/:commentId/moderateComment', auth(UserRole.ADMIN, UserRole.USERS), commentController.moderateComment);




export  const commentRout = rout