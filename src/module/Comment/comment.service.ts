import { CommentsStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

const createComment = async (payload: {
    content: string,
    postId: string,
    authorId: string,
    parentId?: string
}) =>{
    // await prisma.post.findUniqueOrThrow({
    //     where: {
    //         id: payload.postId
    //     }
    // });
    // if(payload.parentId){
    //     await prisma.comments.findUniqueOrThrow({
    //         where: {
    //             id: payload.parentId
    //         }
    //     })
    // }

    const result = await prisma.comments.create({
        data: payload,
    });
    return result
};

const getCommentById = async(commentId : string) =>{
    const result = await prisma.comments.findUnique({
        where:{
            id: commentId
        },
        include:{
            post: {
                select: {
                    id: true,
                    title: true,
                    views: true
                }
            }
        }
    })
    return result
};
const getCommentAuthor= async(authorId: string) =>{
    const result = await prisma.comments.findMany({
        where: {
            authorId
        },
        orderBy: {createAt: "desc"},
        include: {
            post: {
                select: {
                    id: true,
                    title: true
                }
            }
        }
    })
    return result
};
const deleteComment = async(commentId: string, authorId: string) =>{
    const commentData = await prisma.comments.findFirst({
        where: {
            id: commentId,
            authorId
        },
        select:{
            id: true
        }
    });
    if(!commentData) {
        throw new Error("You provided input iis invalid!")
    };

    const result = await prisma.comments.delete({
        where: {
            id: commentData.id
        }
    });
    return result 
};
const updateComment = async ( commentId: string, authorId: string, updateData: {content?: string, status?: CommentsStatus}) =>{
     const commentData = await prisma.comments.findFirst({
        where: {
            id: commentId,
            authorId
        },
        select:{
            id: true
        }
    });
    if(!commentData) {
        throw new Error("You provided input iis invalid!")
    };
    const result = await prisma.comments.update({
        where: {
            id: commentId,
            authorId
        },
        data: updateData
    });
    return result
};
const moderateComment = async (id: string, data: { status: CommentsStatus }) => {
    const commentData = await prisma.comments.findUniqueOrThrow({
        where: {
            id
        },
        select: {
            id: true,
            status: true
        }
    });

    if (commentData.status === data.status) {
        throw new Error(`Your provided status (${data.status}) is already up to date.`)
    }

    return await prisma.comments.update({
        where: {
            id
        },
        data
    })
};


const commentService = {
    createComment,
    getCommentById,
    getCommentAuthor,
    deleteComment,
    updateComment,
    moderateComment
};

export default commentService