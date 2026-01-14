import { NextFunction, Request, Response } from "express";
import { postService } from "./post.service";
import { PostStatus } from "../../../generated/prisma/enums";
import paginationSortingHelper from "../../helper/paginationSortingHelper";
import { UserRole } from "../../middleware/auth";

const createPost = async (req: Request, res: Response) =>{
    try {
        const user = req.user
        if(!user) {
            return res.status(401).json({
            success : false,
            error : "Unauthorized "
        });
        }
        console.log(req.user);
        const result = await postService.createPost(req.body, user.id as string);
        res.status(200).json({
            success : true,
            message : "Your Post create Successfully",
            data: result
        })
    } catch (err: any) {
        res.status(401).json({
            success : false,
            message : err
        });
    };
};

const getAllPost = async (req: Request, res: Response) =>{
    try {
        const {search} = req.query;
        const searchString = typeof search === "string" ? search : undefined;

        const tags = req.query.tag ? (req.query.tags as string).split(",") : [];

        const isFeatured = req.query.isFeatured
        ? req.query.isFeatured === "true" 
        ? true
        :req.query.isFeatured === "false"? false : undefined
        : undefined
        
        const isStatus = req.query.status as PostStatus | undefined

        const authorId = req.query.authorId as string | undefined

        //  Offset Pagination And CursorBased Pagination
        

        // Short by
       

        const {page, limit, skip, sortBy, shortOrder} = paginationSortingHelper(req.query);

        const result = await postService.getAllPost({search: searchString, 
            tags, 
            isFeatured, 
            isStatus, 
            authorId,
            page,
            limit,
            skip,
            sortBy,
            shortOrder
        });
        res.status(200).json(result)
    } catch (err) {
        res.status(404).json({
            success : false,
            error : "gey post failed",
            details : err
        })
    }
};
const getPostById = async (req: Request, res: Response) =>{
    try {
        const {postId} = req.params;
        if(!postId) {
            throw new Error("Post Id is required")
        }
        const result = await postService.getPostById(postId);
        res.status(200).json(result)
    } catch (err) {
        res.status(400).json({
            error : "User id post create failed",
            details: err
        })
    }
};
const getMyPosts = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("You are unauthorized!")
        }
        console.log("User data: ", user)
        const result = await postService.getMyPosts(user.id);
        res.status(200).json(result)
    } catch (e) {
        console.log(e)
        res.status(400).json({
            error: "Post fetched failed",
            details: e
        })
    }
};
const updatePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("You are unauthorized!")
        }

        const { postId } = req.params;
        const isAdmin = user.role === UserRole.ADMIN
        const result = await postService.updatePost(postId as string, req.body, user.id, isAdmin);
        res.status(200).json(result)
    } catch (e) {
        next(e)
    }
};
const deletePost = async (req: Request, res: Response) => {
    try {
        const user = req.user;
        if (!user) {
            throw new Error("You are unauthorized!")
        }

        const { postId } = req.params;
        const isAdmin = user.role === UserRole.ADMIN
        const result = await postService.deletePost(postId as string, user.id, isAdmin);
        res.status(200).json(result)
    } catch (e) {
        const errorMessage = (e instanceof Error) ? e.message : "Post delete failed!"
        res.status(400).json({
            error: errorMessage,
            details: e
        })
    }
};
const getStats = async (req: Request, res: Response) => {
    try {
        const result = await postService.getStats();
        res.status(200).json(result)
    } catch (e) {
        const errorMessage = (e instanceof Error) ? e.message : "Stats fetched failed!"
        res.status(400).json({
            error: errorMessage,
            details: e
        })
    }
}


export const postController = {
    createPost,
    getAllPost,
    getPostById,
    getMyPosts,
    updatePost,
    deletePost,
    getStats
}