//define the type of variables
export type ApplicationStatus=
             |"All"
             |"Applied"
             |"Interview"
             |"Offer"
             |"Rejected"

export type SortOrder="Newest"|"Oldest"









// 把search function从App.tsx 提取出来

// 使用 TypeScript Generic 保留完整的 Application 类型。
export function searchApplications<T extends { company: string }>(
    applications: T[],
    searchTerm: string
): T[] {
    const normalizedSearchTerm = searchTerm.toLowerCase()
    return applications.filter(app =>
        app.company.toLowerCase().includes(normalizedSearchTerm)
    )
}

//Status Filter（状态筛选） 也提取到 utils.ts


export function filterApplicationsByStatus<T extends {status:string}>(
    applications:T[],
    filterStatus:ApplicationStatus
):T[]{
    return applications.filter(app=>filterStatus==="All"||app.status===filterStatus)

}

//sort function 也提取到 utils.ts
export function sortApplications<T extends{id:number}>(
    applications:T[],
    sortOrder:SortOrder
):T[]{
    return [...applications].sort((a,b)=>{
        return sortOrder==="Newest"
               ?b.id-a.id
               :a.id-b.id
    })
}
//Dashboard 统计数量全用的filter function

export function getApplicationStats<T extends{status:string}>(
    applications:T[]
){
    return {
        totalApplications: applications.length,
        appliedCount:applications.filter(
            app=>app.status==="Applied"
        ).length,
        interviewCount: applications.filter(
            app => app.status === 'Interview'
        ).length,

        offerCount: applications.filter(
            app => app.status === 'Offer'
        ).length,

        rejectedCount: applications.filter(
            app => app.status === 'Rejected'
        ).length  
           }

}

