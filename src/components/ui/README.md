# UI kit

Every control on the site comes from here. A part wraps a generated shadcn-vue component from `../shadcn/` (never edited)
and adds our sizes, touch areas and states. Read the part for its props. If a job has no part, add one here first.

| Job                                    | Part                                                         |
| -------------------------------------- | ------------------------------------------------------------ |
| **Actions**                            |                                                              |
| Button, link that looks like a button  | `AppButton` (`tone`, `loading`, `pressed`, `disabledReason`) |
| Icon without text                      | `IconButton` (`label` is required)                           |
| Menu of actions, actions of a row      | `Menu`, `RowMenu`                                            |
| Actions on selected rows               | `BulkBar`                                                    |
| Pick a file                            | `UploadButton`                                               |
| **Fields**                             |                                                              |
| Label, hint and error around a field   | `FormField`                                                  |
| Text, long text, password              | `TextInput`, `TextArea`, `PasswordInput`                     |
| Markdown with a preview                | `MarkdownEditor`                                             |
| Date and time                          | `DateTimeField` (site time zone)                             |
| One of a list                          | `SelectField`; `ComboBox` when the list is long              |
| One of two to four                     | `SegmentedControl`, `RadioGroup`, `ChoiceCards`              |
| Yes or no, saved with the form         | `Checkbox`                                                   |
| On or off, applied at once             | `Switch`                                                     |
| Save a form, warn before leaving       | `SaveBar` with `useLeaveGuard`                               |
| **Page and layout**                    |                                                              |
| Title of a page (the only `h1`)        | `PageHeader`                                                 |
| Block with or without a card           | `Card`, `PageSection`                                        |
| Record page with a side column         | `SplitLayout`                                                |
| Tabs                                   | `Tabs` (`variant="rail"` for a side menu)                    |
| Show or hide a block                   | `Disclosure`                                                 |
| Link to the full list in a card header | `SeeAllLink`                                                 |
| **Lists and data**                     |                                                              |
| Search and filters                     | `FilterBar`, `SearchInput`                                   |
| Table, cards on a phone, sort, pager   | `DataTable`                                                  |
| Facts, statistics, meter               | `StatGrid`, `ProgressBar`                                    |
| Status, tag, count                     | `Chip`                                                       |
| Added and removed lines                | `DiffLines`                                                  |
| **Over the page**                      |                                                              |
| Dialog, side panel                     | `Modal`, `Drawer`                                            |
| Small panel, hint                      | `Popover`, `Tooltip`                                         |
| **Feedback**                           |                                                              |
| Message next to its cause              | `Notice`                                                     |
| Message after a row or bulk action     | `useToast`                                                   |
| Changing number, success tick          | `AnimatedNumber`, `SuccessCheck`                             |
| Text that changes, work in progress    | `TextSwap`, `ShimmerText`                                    |

One folder up are the parts that know more than a control:

| Job                               | Part                                      |
| --------------------------------- | ----------------------------------------- |
| Ask before an action              | `ConfirmDialog`                           |
| Loading, error and content        | `QueryState`, `SkeletonBlock`             |
| Empty list, missing record        | `EmptyState`, `StatePanel`                |
| Pages of a list, more of a thread | `NumberedPager`, `LoadMore`               |
| Verdict, user, statement HTML     | `VerdictBadge`, `UserLink`, `UserContent` |
| Code, difference of two sources   | `CodeEditor`, `SourceDiff`                |
