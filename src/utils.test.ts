import { describe, it, expect } from 'vitest'
import { searchApplications,
    filterApplicationsByStatus,
    sortApplications,
    getApplicationStats } from './utils'

describe('basic test', () => {
    it('checks a simple calculation', () => {
        expect(1 + 1).toBe(2)
    })
})

describe('searchApplications',()=>{
    it('searches applications by company name',()=>{
        const applications = [
            { company: 'Google' },
            { company: 'Apple' },
            { company: 'Microsoft' }
        ]
        const result=searchApplications(applications,'goo')
        expect(result).toEqual([{company:'Google'}])
    })
    it('searches regardless of letter case', () => {
        const applications = [
            { company: 'Google' },
            { company: 'Apple' },
            { company: 'Microsoft' }
        ]
        const result = searchApplications(applications, 'GOOGLE')
        expect(result).toEqual([{ company: 'Google' }])
    })

    it('returns an empty array when no company matches', () => {
        const applications = [
            { company: 'Google' },
            { company: 'Apple' },
            { company: 'Microsoft' }
        ]
        const result = searchApplications(applications,'Amazon' )
        expect(result).toEqual([])
    })
    it('returns all applications when search term is empty', () => {
        const applications = [
            { company: 'Google' },
            { company: 'Apple' },
            { company: 'Microsoft' }
        ]

        const result = searchApplications(applications, '')

        expect(result).toEqual(applications)
    })

})

describe('filterApplicationsByStatus', () => {
    const applications = [
        { company: 'Google', status: 'Applied' },
        { company: 'Apple', status: 'Interview' },
        { company: 'Microsoft', status: 'Applied' },
        { company: 'Amazon', status: 'Offer' }
    ]

    it('returns only applications with matching status', () => {
        const result = filterApplicationsByStatus(applications, 'Applied')

        expect(result).toEqual([
            { company: 'Google', status: 'Applied' },
            { company: 'Microsoft', status: 'Applied' }
        ])
    })

    it('returns all applications when status is All', () => {
        const result = filterApplicationsByStatus(applications, 'All')

        expect(result).toEqual(applications)
    })

    it('returns an empty array when no applications match', () => {
        const result = filterApplicationsByStatus(applications, 'Rejected')

        expect(result).toEqual([])
    })
})


describe('sortApplications', () => {
    const applications = [
        { id: 1, company: 'Google' },
        { id: 3, company: 'Apple' },
        { id: 2, company: 'Amazon' }
    ]

    it('sorts applications by newest first', () => {
        const result = sortApplications(applications, 'Newest')

        expect(result.map(app => app.id)).toEqual([3, 2, 1])
    })

    it('sorts applications by oldest first', () => {
        const result = sortApplications(applications, 'Oldest')

        expect(result.map(app => app.id)).toEqual([1, 2, 3])
    })

    it('does not modify the original array', () => {
        sortApplications(applications, 'Newest')

        expect(applications.map(app => app.id)).toEqual([1, 3, 2])
    })

    it('returns an empty array when there are no applications', () => {
        const result = sortApplications([], 'Newest')

        expect(result).toEqual([])
    })
})

describe('getApplicationStats', () => {
    const applications = [
        { id: 1, company: 'Google', status: 'Applied' },
        { id: 2, company: 'Apple', status: 'Interview' },
        { id: 3, company: 'Amazon', status: 'Applied' },
        { id: 4, company: 'Meta', status: 'Offer' },
        { id: 5, company: 'Netflix', status: 'Rejected' }
    ]

    it('counts applications correctly', () => {
        const result = getApplicationStats(applications)

        expect(result).toEqual({
            totalApplications: 5,
            appliedCount: 2,
            interviewCount: 1,
            offerCount: 1,
            rejectedCount: 1
        })
    })

    it('returns zero counts for an empty array', () => {
        const result = getApplicationStats([])

        expect(result).toEqual({
            totalApplications: 0,
            appliedCount: 0,
            interviewCount: 0,
            offerCount: 0,
            rejectedCount: 0
        })
    })
})