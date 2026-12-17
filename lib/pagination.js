
export const getPaginationParams = (searchParams) => {
  const page = Math.max(
    1,
    Number(searchParams.get("page")) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number(searchParams.get("limit")) || 10)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

export const getPaginationMeta = (page, limit, totalRecords) => {
  return {
    currentPage: page,
    totalPages: Math.ceil(totalRecords / limit),
    totalRecords,
    limit,
  };
};
