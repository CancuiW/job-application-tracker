//Local: http://localhost:5173/

import './App.css'
import { useState,useEffect, type SubmitEvent } from 'react'
//type SubmitEvent ---它是 React 提供的一个 TypeScript 类型，用来描述表单提交事件。


type StatCardProps={
  title:string
  value:number|string
}

type Application={
  id:number 
  company:string 
  position:string
  status:'Applied'|'Interview'|'Offer'|'Rejected'
}


function StatCard({title,value}:StatCardProps){
  return (
    <div className='stat-card'>
      <p className='stat-title'>{title}</p>
      <h3 className='stat-value'>{value}</h3>
    </div>
  )

}

function App() {
  // useState lazy initializer：决定 State 最初是什么值。
  //这一步负责：页面初始化时，从 LocalStorage 恢复之前的数据。
  //try...catch的引入是防止：LocalStorage 里的 JSON 格式损坏，JSON.parse() 会报错
  const [applications,setApplications]=useState<Application[]>(()=>{
    try{
      const savedData = localStorage.getItem("applications")
      return savedData
        ? JSON.parse(savedData) as Application[]
        : []
    }catch{
      return []

    }
    
    
    })

  //   - Application[]：表示由多个 Application 对象组成的数组。
  //   - useState<Application[]>：告诉 TypeScript，这个 State 保存的是 Application 数组。
  //   -[]：初始状态是一个空数组。

  const [company, setCompany] = useState('')

  const [position, setPosition] = useState('')

  const [status, setStatus] = useState<Application['status']>('Applied')
  //Application['status'] 它告诉 TypeScript：这个 State 的类型是 Application 中 status 属性的类型。
  
  const [editingId, setEditingId] = useState<number | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  
  const [sortOrder, setSortOrder] = useState<'Newest' | 'Oldest'>('Newest')
  const [companyError, setCompanyError] = useState('')
  const [positionError, setPositionError] = useState('')


  const totalApplications=applications.length
  const appliedCount = applications.filter(
    app => app.status === 'Applied'
  ).length

  const interviewCount = applications.filter(
    app => app.status === 'Interview'
  ).length

  const offerCount = applications.filter(
    app => app.status === 'Offer'
  ).length
  const rejectedCount = applications.filter(
    app => app.status === 'Rejected'
  ).length

  //。 SubmitEvent<HTMLFormElement>---表明这个提交事件来自一个 HTML form 元素。
  const handleSubmit = (e: SubmitEvent<HTMLFormElement>)=>{
    e.preventDefault()
    const cleanCompany = company.trim()
    const cleanPosition = position.trim()

    
    setCompanyError(cleanCompany.length===0?'Company is required.':'')
    setPositionError(cleanPosition.length === 0 ? 'Position is required.' : '')

    if (cleanCompany.length === 0 || cleanPosition.length === 0) {
      return
    }
   // 判断现在的company是否在修改编辑状态，如果是，则改变原id的数据，如果不是，就生成新的application 
    if(editingId!==null){
      setApplications(prev=>
              prev.map(app=>app.id===editingId
                ? { ...app, company: cleanCompany, position: cleanPosition,status}:
                            app))

      setEditingId(null)
    }else{
      const newApplication: Application = {
        id: Date.now(),
        company: cleanCompany,
        position: cleanPosition,
        status: status

      }

      setApplications(prev => [...prev, newApplication])

    }
    
    setCompany('')
    setPosition('')
    setStatus('Applied')
    
    
  }

  const handleDelete=(id:number)=>{
    setApplications(prev=>prev.filter(app=>app.id!==id))
  }
//当点击进去编辑状态，直接给了一个编辑代码editingId
  const handleEdit=(app:Application)=>{
    setCompany(app.company)
    setPosition(app.position)
    setStatus(app.status)
    setEditingId(app.id)
    setCompanyError('')
    setPositionError('')
  }

  const handleCancelEdit=()=>{
    setEditingId(null)
    setCompany('')
    setPosition('')
    setStatus('Applied')
    setCompanyError('')
    setPositionError('')

  }
//建立一个 filteredApplications 派生数据
// Derived Data（派生数据）** 就是根据已有数据和条件计算出来的数据。
// 它不需要再用一个 useState 保存，因为它可以从 applications、searchTerm 和 filterStatus 直接计算出来。

// 两个变量matchesSearch 和 matchesStatus的引入是分别管理两个条件所设置的，
// 一个是查看搜索的公司名字，一个是查找公司的申请状态 
  const filteredApplications = applications
    .filter(app => {
      const matchesSearch = app.company
                               .toLowerCase()
                               .includes(searchTerm.trim().toLowerCase())

      const matchesStatus =
                          filterStatus === "All" || app.status === filterStatus

      return matchesSearch && matchesStatus
    })
    .sort((a,b)=>{
      return sortOrder==="Newest"
            ?b.id-a.id
            :a.id-b.id
    })
  


    useEffect(()=>{
      localStorage.setItem('applications',JSON.stringify(applications))
    },[applications])


  return (
    <div className="app">
      <header className="header">
        <h1>Job Application Tracker</h1>
        <p>Manage your job search in one place.</p>
      </header>

      <main className="main">

        <section className="dashboard">
          <h2>Dashboard</h2>
          <p>Track your applications and progress.</p>
          <div className="stats-grid">
            <StatCard title="Total Applications" value={totalApplications} />
            <StatCard title="Applied" value={appliedCount} />
            <StatCard title="Interviews" value={interviewCount} />
            <StatCard title="Offers" value={offerCount} />
            <StatCard title="Rejected" value={rejectedCount} />

          </div>
          
        </section>
        {/* Implicit Return隐式---- arr.map(item => ())  */}
        {/* explicit Return显式---- arr.map(item => {return })  */}

        <section className="applications">
          <h2>My Applications</h2>
          <div className='application-controls'>
            <input
              type='text'
              className='search-input'
              placeholder='Search company...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}>
            </input>

            {/* value={filterStatus}：下拉框当前选择的值由 React State 控制。 */}
            <select value={filterStatus} 
                   onChange={(e) => setFilterStatus(e.target.value)}
                   className="filter-select"
            >
              <option value="All">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>

            {/* 从HTML和React的类型定义来看：e.target.value默认返回值就是“string” ，
                 但是State 要求的类型是“newes"t|"Oldest"
               所以需要用e.target.value as "newest"||"oldest" 进行限制*/}
            <select
              value={sortOrder}
              onChange={e =>
                setSortOrder(e.target.value as 'Newest' | 'Oldest')
              }
              className="sort-select"
            >
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
            </select>
          
          </div>
          


          

         


          {/* 
            condition1 ? value1 : condition2 ? value2 : value3 
         叫作 Nested Ternary Operator（嵌套三元运算符） 
         相当于：
            if (condition1) {
               // value1
            } else if (condition2) {
               // value2
            } else {
               // value3
            }
            */}


          {applications.length === 0 ? 
          (<p>No applications yet. Add your first application!</p>):
            filteredApplications.length === 0 ? 
            (<p>No matching applications found.</p>):
            (<div className='application-list'>
              {filteredApplications.map(app => (
                <div key={app.id}
                  className='application-card'>
                  <div className='application-card-header'>
                    <h3>{app.company}</h3>
                    <span
                      // Template Literal（模板字符串） `${}`
                    className={`status-badge status-${app.status.toLowerCase()}`}
                    >
                      {app.status}</span>
                   
                  </div>

                  <p>{app.position}</p>
                  <div className='application-card-actions'>
                    <button type='button'
                      onClick={() => handleEdit(app)}>Edit</button>
                    <button type='button'
                      onClick={() => handleDelete(app.id)}>Delete</button>
                  </div>     
                </div>
              ))}

            </div>
          )}
           
          
          <form onSubmit={handleSubmit} className="application-form">
         
            <div className="form-field">
              <label htmlFor="company">Company</label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value)
                  setCompanyError('')

                }}
                placeholder="Enter company name"
                // required
              />
              {companyError && <p className='form-error'>{companyError}</p>}
            </div>
            <div className="form-field">
              <label htmlFor='position'>Position</label>
              <input
                id='position'
                value={position}
                onChange={(e) => {
                  setPosition(e.target.value)
                  setPositionError('')
                }}
                placeholder='Enter Position'
                type='text'
                // required
              />
              {positionError && <p className='form-error'>{positionError}</p>}
            </div>
            <div className="form-field">
              <label htmlFor='status'>Status</label>
              <select
                id='status'
                value={status}
                onChange={(e) => setStatus(e.target.value as Application['status'])}
              //as Application['status']---------TypeScript 的 Type Assertion（类型断言）
              //我们希望 status 只能接受四种值。但是 TypeScript 默认把 HTML 输入元素的 value 理解为普通的 string。
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>

              </select>
            </div>

            <div className="form-actions">
              <button type='submit' 
                      className="primary-button" 
              >
                {editingId !== null ? 'Save Changes' : 'Add Application'}
              </button>
              {editingId !== null && (
                <button type="button" 
                        className="secondary-button"
                        onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
           
          </form>

          
        </section>
      </main>
    </div>

    
  )
}

export default App
