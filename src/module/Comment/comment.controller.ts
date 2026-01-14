import { Request, Response } from "express";
import commentService from "./comment.service";

const createComment = async (req: Request, res: Response) =>{
    try {
        const user = req.user;
        req.body.authorId = user?.id; 
        const result = await commentService.createComment(req.body)
        res.status(200).json(result)
    } catch (err: any) {
    res.status(400).json({
        success: false,
        message: err.message || "Create comment failed"
    });
}

};
const getCommentById = async (req: Request, res: Response) =>{
    try {
        const {commentId} = req.params;
        const result = await commentService.getCommentById(commentId as string)
        res.status(200).json(result)
    } catch (err) {
        throw new Error("Create comment failed")
    }
};
const getCommentAuthor = async (req: Request, res: Response) =>{
    try {
        const {authorId} = req.params;
        const result = await commentService.getCommentById(authorId as string)
        res.status(200).json(result)
    } catch (err) {
        throw new Error("Create comment failed")
    }
};
const deleteComment = async (req: Request, res: Response) =>{
    try {
        const user = req.user;
        const {commentId} = req.params;
        const result = await commentService.deleteComment(commentId as string, user?.id as string)
        res.status(200).json(result)
    } catch (err) {
        throw new Error("Create comment failed")
    }
};
const updateComment = async (req: Request, res: Response) =>{
    try {
        const user = req.user;
        const {commentId} = req.params;
        const result = await commentService.updateComment(commentId as string, user?.id as string, req.body)
        res.status(200).json(result)
    } catch (err) {
        res.status(400).json({
            success: false,
            message: "Your Comment Update failed"
        })
    }
};
const moderateComment = async (req: Request, res: Response) => {
    try {
        const { commentId } = req.params;
        const result = await commentService.moderateComment(commentId as string, req.body)
        res.status(200).json(result)
    } catch (e) {
        const errorMessage = (e instanceof Error) ? e.message : "Comment update failed!"
        res.status(400).json({
            error: errorMessage,
            details: e
        })
    }
};


const commentController = {
    createComment,
    getCommentById,
    getCommentAuthor,
    deleteComment,
    updateComment,
    moderateComment
};

export default commentController