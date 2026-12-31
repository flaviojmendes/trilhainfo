import { Level } from './RoadmapModel';

export interface RoadmapObjectModel {
  file: Level[];
  title: string;
}

export interface RoadmapFileModel {
  'primeira-vaga': RoadmapObjectModel;
  frontend: RoadmapObjectModel;
  react: RoadmapObjectModel;
  backend: RoadmapObjectModel;
  devops: RoadmapObjectModel;
  'data-engineer': RoadmapObjectModel;
  test: RoadmapObjectModel;
  fullstack: RoadmapObjectModel;
  entrevistas: RoadmapObjectModel;
}
