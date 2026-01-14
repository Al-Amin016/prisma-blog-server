import {Router } from "express";
import { postController } from "./post.controller";
import auth, { UserRole } from "../../middleware/auth";

const rout = Router()



rout.get('/', postController.getAllPost);
rout.get('/:postId', postController.getPostById);
rout.get('/stats', auth(UserRole.ADMIN), postController.getStats);
rout.get('/my-posts', auth(UserRole.USERS, UserRole.ADMIN), postController.createPost);
rout.post('/', auth(UserRole.USERS, UserRole.ADMIN), postController.getMyPosts);
rout.patch('/:postId', auth(UserRole.USERS, UserRole.ADMIN), postController.updatePost);
rout.delete('/:postId', auth(UserRole.USERS, UserRole.ADMIN), postController.deletePost);



export const postRout: Router = rout;