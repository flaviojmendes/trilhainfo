import MainLayout from '../components/layouts/MainLayout';
import MainRoadmaps from '../components/MainRoadmaps';
import Hero from '../components/Hero';
import ProjectInfo from '../components/ProjectInfo';
import { StartHere } from '../components/Study/StartHere';
import { TodaySession } from '../components/Study/TodaySession';
import { useLessonStore } from '../lessons/progress';
import HomeQuestions from '../components/HomeQuestions';

export default function HomePage() {
  const studying = Object.keys(useLessonStore().lessons).length > 0;
  return (
    <MainLayout>
      <div className="home">
        {/* Whoever is already studying opens the site on the next activity, not on a pitch. */}
        {studying ? (
          <div className="study-home">
            <TodaySession heading="h1" />
          </div>
        ) : (
          <>
            <Hero />
            <StartHere />
          </>
        )}
        <MainRoadmaps />
        <ProjectInfo />
        <HomeQuestions />
      </div>
    </MainLayout>
  );
}
