import { ContainerSheet } from '@/components/container-sheet';
import { IDocumentInfo } from '@/interfaces/database/document';
import { formatFileSize } from '@/utils/common-util';
import { formatLocalizedDate } from '@/utils/date';
import { useTranslation } from 'react-i18next';

const InfoFields = [
  'name',
  'size',
  'type',
  'create_time',
  'update_time',
] as const;

type InfoField = (typeof InfoFields)[number];

function formatInfoValue(field: InfoField, document: IDocumentInfo, language?: string) {
  switch (field) {
    case 'size':
      return formatFileSize(document.size);
    case 'create_time':
      return formatLocalizedDate(document.create_time, language);
    case 'update_time':
      return formatLocalizedDate(document.update_time, language);
    default:
      return document[field];
  }
}

type DocumentInfoSheetProps = {
  document: IDocumentInfo;
  container: HTMLElement;
  onClose: () => void;
};

export function DocumentInfoSheet({
  document,
  container,
  onClose,
}: DocumentInfoSheetProps) {
  const { t, i18n } = useTranslation();

  return (
    <ContainerSheet
      open
      onClose={onClose}
      container={container}
      title={t('knowledgeDetails.info')}
    >
      <dl className="space-y-4">
        {InfoFields.map((key) => (
          <div key={key} className="flex gap-4 text-sm">
            <dt className="w-24 shrink-0 text-text-secondary">
              {t(`knowledgeDetails.infoFields.${key}`, {
                defaultValue: key,
              })}
            </dt>
            <dd className="min-w-0 flex-1 break-words text-text-primary">
              {formatInfoValue(key, document, i18n?.language)}
            </dd>
          </div>
        ))}
      </dl>
    </ContainerSheet>
  );
}
