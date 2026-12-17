import { afterEach,describe, it, expect } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import App from './App'

//User Interaction Testing（用户交互测试）
import userEvent from '@testing-library/user-event'

//这样每个测试结束后，都会清理之前渲染的 React 组件。
// 1. cleanup() 清理 React 渲染的 DOM。
// 2. localStorage.clear() 清除测试留下的本地数据。
afterEach(()=>{
    cleanup()
    localStorage.clear()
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


