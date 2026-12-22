import type { Schemas } from '../schemas';
import type { CallOptions, JsonBodyOf } from '../typed';

export type ProblemData = Schemas['ProblemDataResponse'];
export type Checker = ProblemData['checker'];
export type Grader = ProblemData['grader'];
export type JsonObject = NonNullable<ProblemData['checkerArgs']>;
export type TestCase = Schemas['TestCaseResponse'];
/** A judge's compile check of an uploaded checker or interactor. */
export type SourceCheck = Schemas['SourceCheckResponse'];
/** A test's own checker: the custom bridged checker is problem-wide only. */
export type CaseChecker = TestCase['checker'];
/** `C` a single test, `S` opens a scored group, `E` closes it. */
export type CaseType = TestCase['type'];
/** The whole configuration and the test list. */
export type ProblemDataBody = JsonBodyOf<'/problems/{code}/data', 'put'>;

/** A source file that can be uploaded. */
export type SourceFileKind = CallOptions<
  '/problems/{code}/data/files/{kind}',
  'post'
>['path']['kind'];
/** Any stored data file, a legacy generator included: each can be deleted. */
export type DataFileKind = CallOptions<
  '/problems/{code}/data/files/{kind}',
  'delete'
>['path']['kind'];
