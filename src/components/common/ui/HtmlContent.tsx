import parseHTML from 'html-react-parser';

type TProps = {
  content: string;
};

export function HtmlContent({ content }: TProps) {
  try {
    return parseHTML(content);
  } catch {
    return null;
  }
}
