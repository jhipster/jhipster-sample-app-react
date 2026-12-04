/**
 * Sets the title of the browser tab while the page is displayed.
 * React hoists the `<title>` into the `<head>`, and restores the previous title when the page is left.
 */
const PageTitle = ({ title }: { title: string }) => <title>{title}</title>;

export default PageTitle;
