import { describe, it, expect } from 'vitest'
import { searchApplications,filterApplicationsByStatus } from './utils'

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
})