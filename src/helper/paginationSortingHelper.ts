type IOption = {
    page?: number | string,
    limit?: number | string,
    shortBy?: string,
    shortOrder?: string
};
type IOptionResult = {
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    shortOrder: string
};

const paginationSortingHelper = (option: IOption) : IOptionResult =>{

    const page: number = Number(option.page) || 1;
    const limit: number = Number(option.limit) || 10;
    const skip = (page - 1 ) * limit;


    const sortBy = option.shortBy || "content";
    const shortOrder = option.shortOrder || "desc";

    return{
        page,
        limit,
        skip,
        sortBy,
        shortOrder
    }
};

export default paginationSortingHelper;