import { CommentsStatus, Post, PostStatus } from "../../../generated/prisma/client";
import { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";

const createPost = async (
  data: Omit<Post, "id" | "createAt" | "updateAt" | "authorId: payload.authorId">,
  userId: string
) => {
  const result = await prisma.post.create({
    data: {
      ...data,
      authorId: userId,
    },
  });
  return result;
};
const getAllPost = async (payload: { 
  search: string | undefined, 
  tags: string[] | [],
  isFeatured: boolean | undefined,
  isStatus: PostStatus | undefined,
  authorId : string | undefined,
  page: number,
  limit: number,
  skip: number,
  sortBy : string | undefined,
  shortOrder: string | undefined
  }) => {

    const andCondition: PostWhereInput[] = []

    // Search and Filtering 

    if(payload.search) {
      andCondition.push(
        {
          OR: [
          {
            title: {
            contains: payload.search ,
            mode: "insensitive",
          },
          },
          {
            content: {
            contains: payload.search,
            mode: "insensitive"
          }
          }, 
          {
            tag: {
              has: payload.search
            }
          }
      ],
        },
      )
    };

    if(payload.tags.length > 0) {
      andCondition.push({
          tag:{
            hasEvery: payload.tags as string[]
          }
        })
    };

    if(typeof payload.isFeatured === 'boolean') {
      andCondition.push({
        isFeatured: payload.isFeatured
      })
    };
    if(payload.isStatus) {
      andCondition.push({
        status: payload.isStatus,
      })
    }

    if(payload.authorId) {
      andCondition.push({ 
        authorId: payload.authorId 
      })
    }

    //  Offset Pagination And CursorBased Pagination

  const result = await prisma.post.findMany({
    take: payload.limit,
    skip: payload.skip,
     where: {
      AND:andCondition
    },
    orderBy: {
      [payload.sortBy as string] : payload.shortOrder
    },
    include:{
      _count:{
        select: {comment: true},
      },
    }
  });
  const total = await prisma.post.count({
    where: {
      AND:andCondition
    }
  })
  return {
    data: result,
    pagination: {
      total,
      page: payload.page,
      limit: payload.limit,
      totalPages: Math.ceil(total/payload.limit)
    }
  }
};
const getPostById = async(postId: string) =>{
  const result = await prisma.$transaction(async (tx) =>{
    await tx.post.update({
    where: {
      id: postId
    },
    data: {
      views: {
        increment: 1,
      },
    }
  })
  const postData = await tx.post.findUnique({
    where:{
      id: postId
    },
    include: {
      comment: {
        where:{
          parentId: null,
          status: CommentsStatus.APPROVED
        },
        orderBy: {createAt: "desc"},
        include: {
          replies: {
            where: {
              status: CommentsStatus.APPROVED
            },
            orderBy: {createAt: "asc"},
            include: {
              here: {
              status: CommentsStatus.APPROVED
            },
              replies: true
            }
          }
        }
      },
      _count: {
        select: {comment: true},
      }
    }
  });
  return postData
  })
  return result
};
const getMyPosts = async (authorId: string) => {
    await prisma.user.findUniqueOrThrow({
        where: {
            id: authorId,
            status: "ACTIVE"
        },
        select: {
            id: true
        }
    })


    const result = await prisma.post.findMany({
        where: {
            authorId
        },
        orderBy: {
           createAt: "desc"
        },
        include: {
            _count: {
                select: {
                    comment: true,
                }
            }
        }
    });

    // const total = await prisma.post.aggregate({
    //     _count: {
    //         id: true
    //     },
    //     where: {
    //         authorId
    //     }
    // })

    return result;
};
const updatePost = async (postId: string, data: Partial<Post>, authorId: string, isAdmin: boolean) => {
    const postData = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        },
        select: {
            id: true,
            authorId: true
        }
    })

    if (!isAdmin && (postData.authorId !== authorId)) {
        throw new Error("You are not the owner/creator of the post!")
    }

    if (!isAdmin) {
        delete data.isFeatured
    }

    const result = await prisma.post.update({
        where: {
            id: postData.id
        },
        data
    })

    return result;

};
const deletePost = async (postId: string, authorId: string, isAdmin: boolean) => {
    const postData = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        },
        select: {
            id: true,
            authorId: true
        }
    })

    if (!isAdmin && (postData.authorId !== authorId)) {
        throw new Error("You are not the owner/creator of the post!")
    }

    return await prisma.post.delete({
        where: {
            id: postId
        }
    })

};
const getStats = async () => {
    return await prisma.$transaction(async (tx) => {
        const [totalPosts, publlishedPosts, draftPosts, archivedPosts, totalComments, approvedComment, totalUsers, adminCount, userCount, totalViews] =
            await Promise.all([
                await tx.post.count(),
                await tx.post.count({ where: { status: PostStatus.PUBLISHED } }),
                await tx.post.count({ where: { status: PostStatus.DRAFT } }),
                await tx.post.count({ where: { status: PostStatus.ARCHIVED } }),
                await tx.comments.count(),
                await tx.comments.count({ where: { status: CommentsStatus.APPROVED } }),
                await tx.user.count(),
                await tx.user.count({ where: { role: "ADMIN" } }),
                await tx.user.count({ where: { role: "USER" } }),
                await tx.post.aggregate({
                    _sum: { views: true }
                })
            ])

        return {
            totalPosts,
            publlishedPosts,
            draftPosts,
            archivedPosts,
            totalComments,
            approvedComment,
            totalUsers,
            adminCount,
            userCount,
            totalViews: totalViews._sum.views
        }
    })

}


export const postService = {
  createPost,
  getAllPost,
  getPostById,
  getMyPosts,
  updatePost,
  deletePost,
  getStats
};
