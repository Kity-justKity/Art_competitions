import {BrowserRouter, Route, Routes} from "react-router-dom";
import CompetitionsListPage from './pages/CompetitionsListPage/CompetitionsListPage.jsx';
import CompetitionPage from './pages/CompetitionPage/CompetitionPage.jsx';
import CompetitionCreatePage from '@/pages/CompetitionCreatePage/CompetitionCreatePage.jsx';
import GeneralTemplate from './pages/GeneralTemplate/GeneralTemplate.jsx';
import ProtectedRoute from '@/components/ProtectedRoute.jsx';
import ProfilePage from '@/pages/ProfilePage/ProfilePage.jsx';
import WorkPage from '@/pages/WorkPage/WorkPage.jsx';
import SubmissionPage from '@/pages/SubmissionPage/SubmissionPage.jsx';
import ManualPage from '@/pages/ManualPage/ManualPage.jsx';
import BookmarkPage from '@/pages/BookmarkPage/BookmarkPage.jsx';
import PersonalData from '@/components/PersonalData/PersonalData.jsx';
import CreatedCompetitions from '@/components/CreatedCompetitions/CreatedCompetitions.jsx';
import ParticipatingCompetitions from '@/components/ParticipatingCompetitions/ParticipatingCompetitions.jsx';
import ResetPage from '@/pages/ResetPage/ResetPage.jsx';
import CompetitionEditPage from '@/pages/CompetitionEditPage/CompetitionEditPage.jsx';



const AppRouter = () => {

    return (
        <BrowserRouter>
        {/* {console.log('=========рендер роутера=========')} */}
            <Routes>
                <Route element={<GeneralTemplate/>}>
                    <Route path={'/'} element={<>Главная страницв</>} />
                    <Route path={'/reset'} element={<ResetPage/>} />
                    <Route path={'/competitions'} element={<CompetitionsListPage/>} />
                    <Route path={'/competition/:id'} element={<CompetitionPage/>}/>
                    <Route path={'/competition/:id/edit'} element={<CompetitionEditPage/>}/>
                    <Route path={'/competition/create'} element={<CompetitionCreatePage/>} />
                    <Route path={'/competitions/bookmarks'} element={<BookmarkPage/>} />
                    <Route path={'/competition/:idc/:ids/work/:id'} element={<WorkPage/>}/>
                    <Route path={'/competition/:idc/:ids/submission'} element={<SubmissionPage/>}/>
                    <Route path={'/manual'} element={<ManualPage/>}/>

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                            <ProfilePage />
                            </ProtectedRoute>
                        }>
                        {/* <Route path={'/profile/personaldata'} element={<CompetitionsListPage/>} />
                        <Route path={'/profile/competitions'} element={<CompetitionsListPage/>} />
                        <Route path={'/profile/logout'} element={<CompetitionsListPage/>} /> */}

                        <Route path="personaldata" element={<PersonalData />} />
                        <Route path="created_competitions" element={<CreatedCompetitions />} />
                        <Route path="participating_competitions" element={<ParticipatingCompetitions />} />
                    </Route>

                    {/* <Route path={'/books/:id'} element={<BookPage/>}></Route>
                    <Route path={'/transactions/:id'} element={<TransactionPage/>}></Route>
                    <Route path={'/transactions'} element={<TransactionPage/>}></Route>
                    <Route path={'/'} element={<HomePage/>}/>
                    <Route element={<AuthLayout/>}>
                        <Route path={'/login'} element={<LoginPage/>}/>
                        <Route path={'/register'} element={<RegisterPage/>}/>
                    </Route>
                    <Route path={'/*'} element={<NotFoundPage/>}/> */}
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default AppRouter
