// 把search function从App.tsx 提取出来

// 使用 TypeScript Generic 保留完整的 Application 类型。
export function searchApplications<T extends { company: string }>(
    applications: T[],
    searchTerm: string
): T[] {
    return applications.filter(app =>
        app.company.toLowerCase().includes(searchTerm.toLowerCase())
    )
}

//Status Filter（状态筛选） 也提取到 utils.ts


export function filterApplicationsByStatus<T extends {status:string}>(
    applications:T[],
    filterStatus:string
):T[]{
    return applications.filter(app=>filterStatus==="All"||app.status===filterStatus)

}