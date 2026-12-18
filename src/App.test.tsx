import { afterEach,describe, it, expect,vi } from 'vitest'
import { cleanup, render, screen,waitForElementToBeRemoved } from '@testing-library/react'
import App from './App'
import { useEffect, useState } from 'react'


//这个组件模拟了一个简单的 API 数据加载过程。
function ApiDemo() {
    const [applications, setApplications] = useState<
        { company: string }[]
    >([])

    const [loading, setLoading] = useState(true)
    const [error,setError]=useState('')

    useEffect(() => {
        const loadApplications = async () => {
            try{
                const response = await fetch('/api/applications')
                const data = await response.json()

                setApplications(data)
                
            }catch{
                setError('Failed to load applications.')
            }finally{
                setLoading(false)
            }
            
        }

        loadApplications()
    }, [])

    if (loading) {
        return <p>Loading...</p>
    }
    // 请求失败
    if (error) {
        return <p>{error}</p>
    }
     //请求成功，显示数据
    return (
        <div>
            {applications.map((app, index) => (
                <p key={index}>{app.company}</p>
            ))}
        </div>
    )
}


//User Interaction Testing（用户交互测试）
import userEvent from '@testing-library/user-event'

//这样每个测试结束后，都会清理之前渲染的 React 组件。
// 1. cleanup() 清理 React 渲染的 DOM。
// 2. localStorage.clear() 清除测试留下的本地数据。
//vi.restoreAllMocks(). 它会在每个测试结束后恢复 Spy 和 Mock，避免一个测试影响另一个测试。
//  vi.unstubAllGlobals()结合 line 5553-555中的vi.stubGlobal('fetch', mockFetch)，
//。  它会恢复被 vi.stubGlobal() 替换的全局变量。例如，把 fetch 恢复成原来的实现。
afterEach(()=>{
    cleanup()
    localStorage.clear()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
})



describe('App component', () => {
    it('renders the page title', () => {
        render(<App />)

        expect(
            screen.getByRole('heading', {
                name: 'Job Application Tracker'
            })
        ).toBeInTheDocument()
    })

    it('shows validation errors when fields are empty', async()=>{
        const user=userEvent.setup()
        render(<App />)
        // user.click()：模拟用户点击。
        await user.click(
            screen.getByRole('button',{
                name:'Add Application'
            })
        )
        expect(screen.getByText('Company is required.')).toBeInTheDocument()
        expect(screen.getByText('Position is required.')).toBeInTheDocument()
        
    
    })
    //delete an application

    it('deletes an application', async ()=>{
        const user=userEvent.setup()
        render (<App />)
        // user.type()：模拟用户输入
        await user.type(
            screen.getByLabelText('Company'),'Google'
        )
        await user.type(
            screen.getByLabelText('Position'), 'Frontend Developer'
        )
        await user.click(
            // getByRole()：查找页面中应该存在的元素。
            screen.getByRole('button',{
                name:'Add Application'
            })
        )

        expect(
            screen.getByRole('heading', { name: 'Google' })
        ).toBeInTheDocument()

        await user.click(
            screen.getByRole('button',{name:'Delete'})
        )
        // queryByRole()：查找可能不存在的元素。
        // .not.toBeInTheDocument()：验证元素已经从页面消失。
        expect(
            screen.queryByRole('heading',{ name: 'Google' })         
        ).not.toBeInTheDocument()
        



    })


    // User Interaction Testing（用户交互测试）
    it('adds a new application', async () => {
        const user = userEvent.setup()

        render(<App />)

        await user.type(
            screen.getByLabelText('Company'),
            'Google'
        )

        await user.type(
            screen.getByLabelText('Position'),
            'Frontend Developer'
        )

        await user.click(
            screen.getByRole('button', {
                name: 'Add Application'
            })
        )

        expect(screen.getByRole('heading', {
            name: 'Google'
        })).toBeInTheDocument()
        expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
    })

    it('edit an application', async()=>{
        const user= userEvent.setup()

        render(<App />)

        // 1. 添加 Google
        await user.type(
            screen.getByLabelText('Company'),
            'Google'
        )

        await user.type(
            screen.getByLabelText('Position'),
            'Frontend Developer'
        )

        await user.click(
            screen.getByRole('button', {
                name: 'Add Application'
            })
        )

        // 2. 点击 Edit
        await user.click(
            screen.getByRole('button', {
                name: 'Edit'
            })
        )
        // 3. 修改公司名称
        const companyInput = screen.getByLabelText('Company')
        //模拟用户清空输入框中的原有内容。
        await user.clear(companyInput)
        await user.type(companyInput, 'Amazon')

        // 4. 保存修改
        await user.click(
            screen.getByRole('button', {
                name: 'Save Changes'
            })
        )

        // 5. 验证修改结果
        expect(
            screen.getByRole('heading', {
                name: 'Amazon'
            })
        ).toBeInTheDocument()

        expect(
            screen.queryByRole('heading', {
                name: 'Google'
            })
        ).not.toBeInTheDocument()



    })
    //Search Application（搜索申请记录）测试。
    // 我们希望模拟这样的操作：
    // 1. 添加 Google。
    // 2. 添加 Amazon。
    // 3. 在搜索框输入 Google。
    // 4. 页面只显示 Google，不显示 Amazon。

    it('searches applications by company name', async () => {
        const user = userEvent.setup()

        render(<App />)

        // 添加 Google
        await user.type(
            screen.getByLabelText('Company'),
            'Google'
        )

        await user.type(
            screen.getByLabelText('Position'),
            'Frontend Developer'
        )

        await user.click(
            screen.getByRole('button', {
                name: 'Add Application'
            })
        )

        // 添加 Amazon
        await user.type(
            screen.getByLabelText('Company'),
            'Amazon'
        )

        await user.type(
            screen.getByLabelText('Position'),
            'Software Engineer'
        )

        await user.click(
            screen.getByRole('button', {
                name: 'Add Application'
            })
        )

        // 搜索 Google
        await user.type(
            screen.getByPlaceholderText('Search company...'),
            'Google'
        )

        // 验证搜索结果
        expect(
            screen.getByRole('heading', { name: 'Google' })
        ).toBeInTheDocument()

        expect(
            screen.queryByRole('heading', { name: 'Amazon' })
        ).not.toBeInTheDocument()
    })

    //Filter Application（筛选申请记录）测试
    //Google	Applied；
    //Amazon	Interview
    //当用户选择 Interview 时：
    //  - Amazon 应该显示。
    // - Google 应该消失。
    it('filters applications by status', async () => {
        const user = userEvent.setup()

        render(<App />)

        // 添加 Google
        await user.type(
            screen.getByLabelText('Company'),
            'Google'
        )
        await user.type(
            screen.getByLabelText('Position'),
            'Frontend Developer'
        )

        await user.click(
            screen.getByRole('button', {
                name: 'Add Application'
            })
        )

        // 添加 Amazon
        await user.type(
            screen.getByLabelText('Company'),
            'Amazon'
        )
        await user.type(
            screen.getByLabelText('Position'),
            'Software Engineer'
        )

        // 将申请状态改为 Interview
        //selectOptions() 用来模拟用户选择下拉框中的选项。
        await user.selectOptions(
            screen.getByLabelText('Status'),
            'Interview'
        )

        await user.click(
            screen.getByRole('button', {
                name: 'Add Application'
            })
        )

        // 筛选 Interview
        await user.selectOptions(
            screen.getByDisplayValue('All Statuses'),
            'Interview'
        )

        // 验证结果
        expect(
            screen.getByRole('heading', { name: 'Amazon' })
        ).toBeInTheDocument()

        expect(
            screen.queryByRole('heading', { name: 'Google' })
        ).not.toBeInTheDocument()
    })

    //Sort（排序）测试
    //添加顺序
    //Google Amazon
    //Newest
    it('sorts applications by date', async () => {
        const user = userEvent.setup()

        render(<App />)

        // 添加 Google
        await user.type(screen.getByLabelText('Company'), 'Google')
        await user.type(screen.getByLabelText('Position'), 'Frontend Developer')

        await user.click(
            screen.getByRole('button', { name: 'Add Application' })
        )

        // 添加 Amazon
        await user.type(screen.getByLabelText('Company'), 'Amazon')
        await user.type(screen.getByLabelText('Position'), 'Software Engineer')

        await user.click(
            screen.getByRole('button', { name: 'Add Application' })
        )

        // 选择 Oldest
        await user.selectOptions(
            screen.getByDisplayValue('Newest First'),
            'Oldest'
        )

        // 检查顺序
        const googleHeading = screen.getByRole('heading', {
            name: 'Google'
        })

        const amazonHeading = screen.getByRole('heading', {
            name: 'Amazon'
        })
        //compareDocumentPosition()	比较两个元素在 DOM 中的位置
        //FOLLOWING	第二个元素在第一个元素后面
        //PRECEDING	第二个元素在第一个元素前面
        //
        expect(
            googleHeading.compareDocumentPosition(amazonHeading)
        ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    })

    //Cancel Edit 测试
    // 1. 添加 Google。
    // 2. 点击 Edit。
    // 3. 修改公司名称为 Amazon。
    // 4. 点击 Cancel。
    // 5. 确认 Google 仍然存在。
    // 6. 确认 Amazon 没有被保存。

    it('cancels editing an application', async () => {
        const user = userEvent.setup()

        render(<App />)

        // 添加 Google
        await user.type(screen.getByLabelText('Company'), 'Google')
        await user.type(screen.getByLabelText('Position'), 'Frontend Developer')

        await user.click(
            screen.getByRole('button', { name: 'Add Application' })
        )

        // 点击 Edit
        await user.click(screen.getByRole('button', { name: 'Edit' }))

        // 修改公司名称
        const companyInput = screen.getByLabelText('Company')

        await user.clear(companyInput)
        await user.type(companyInput, 'Amazon')

        // 点击 Cancel
        await user.click(screen.getByRole('button', { name: 'Cancel' }))

        // 验证 Google 仍然存在
        expect(
            screen.getByRole('heading', { name: 'Google' })
        ).toBeInTheDocument()

        // 验证 Amazon 没有被保存
        expect(
            screen.queryByRole('heading', { name: 'Amazon' })
        ).not.toBeInTheDocument()
    })

    //
    it('handles invalid localStorage data', () => {
        //它是在测试开始时，主动向 LocalStorage 写入错误数据。
        localStorage.setItem('applications', 'invalid json')

        render(<App />)

        expect(
            screen.getByText('No applications yet. Add your first application!')
        ).toBeInTheDocument()
    })


})


//使用 vi.spyOn() 检查用户添加一条 Job Application 后，
// 程序是否真的调用了 localStorage.setItem() 保存数据。

it('saves applications to localStorage', async () => {
    const user = userEvent.setup()

    //- 监控浏览器原本的 setItem() 方法。
    //- 记录它有没有被调用，以及调用时传入了什么参数。
    //- 默认情况下，原来的 setItem() 仍然正常执行。
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
    

    render(<App />)

    await user.type(screen.getByLabelText('Company'), 'Google')
    await user.type(screen.getByLabelText('Position'), 'Frontend Developer')

    await user.click(
        screen.getByRole('button', { name: 'Add Application' })
    )

    //它检查两件事：
    //1. 保存数据时使用的 key 是不是 applications。
    //2. 保存的数据字符串中是否包含 Google。
    expect(setItemSpy).toHaveBeenCalledWith(
        'applications',
        expect.stringContaining('"company":"Google"')
    )
    

    //setItemSpy.mock.calls 可以导出所有的参数
    //[
    //   [
    //       'applications',
    //     '[{"id":123,"company":"Google","position":"Frontend Developer","status":"Applied"}]'
    //   ]
    // ]
    //setItemSpy.mock.calls[0][1]----保存的 JSON 字符串
    console.log('所有调用记录：', setItemSpy.mock.calls)

    const savedCall = setItemSpy.mock.calls.find(
        item => item[1].includes('Google')
    )
    expect(savedCall).toBeDefined()
    if (!savedCall) {
        throw new Error('Google was not saved to localStorage')
    }

    const savedData = savedCall[1]

    const applications = JSON.parse(savedData)

    expect(applications[0].company).toBe('Google')
    expect(applications[0].position).toBe('Frontend Developer')
})



//验证的是 mockFetch() 能否返回 Promise，以及 response.json() 能否返回数据。
it('tests an asynchronous API response', async () => {
    const mockFetch = vi.fn()

    mockFetch.mockResolvedValue({
        json: vi.fn().mockResolvedValue([
            {
                id: 1,
                company: 'Google',
                position: 'Frontend Developer',
                status: 'Applied'
            }
        ])
    })

    const response = await mockFetch()
    const data = await response.json()

    expect(data[0].company).toBe('Google')
    expect(mockFetch).toHaveBeenCalledTimes(1)
})

//使用 findByText() 等待 React 页面显示 API 返回的 Google 数据。
// 我们希望测试下面这个过程：
// 1. 组件加载时显示 Loading...。
// 2. 组件调用 fetch()。
// 3. API 返回 Google 数据。
// 4. 页面显示 Google，Loading 消失。

it('displays applications after API response', async () => {
    const mockFetch = vi.fn()

    mockFetch.mockResolvedValue({
        json: vi.fn().mockResolvedValue([
            {
                id: 1,
                company: 'Google',
                position: 'Frontend Developer',
                status: 'Applied'
            }
        ])
    })
    //vi.stubGlobal()：把全局 fetch 替换成 Mock。
    vi.stubGlobal('fetch', mockFetch)

    render(<ApiDemo />)

    // 页面刚加载时，显示 Loading
    expect(screen.getByText('Loading...')).toBeInTheDocument()

    //screen.queryByText（）我们希望元素消失后，查询结果返回 null
    //如果使用 getByText，元素不存在时会直接抛出错误。

    //waitForElementToBeRemoved(() => ...)
    // 它会反复检查这个元素是否还存在。
    // - 还存在：继续等待。
    // - 已经消失：等待结束。
    // - 超时仍未消失：测试失败。
    
    await waitForElementToBeRemoved(() =>

        screen.queryByText('Loading...')
    )

    // 等待 API 数据加载，并等待 Google 出现， 等待 React 更新 DOM
    expect(await screen.findByText('Google')).toBeInTheDocument()

    // 数据加载完成后，Loading 消失，检查 Loading 是否消失。
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()

    expect(mockFetch).toHaveBeenCalledTimes(1)
})

//测试 API 请求失败
it('displays an error when API request fails', async () => {
    const mockFetch = vi.fn()
    //它模拟的是：fetch() 返回一个失败的 Promise。
    mockFetch.mockRejectedValue(new Error('Network Error'))

    vi.stubGlobal('fetch', mockFetch)

    render(<ApiDemo />)

    // 刚开始显示 Loading
    expect(screen.getByText('Loading...')).toBeInTheDocument()

    // 等待错误信息出现
    expect(
        await screen.findByText('Failed to load applications.')
    ).toBeInTheDocument()

    // 确认 Loading 消失
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()

    expect(mockFetch).toHaveBeenCalledTimes(1)
})