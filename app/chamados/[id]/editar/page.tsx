import { TicketForm } from '@/components/chamados/TicketForm'

export default async function EditarChamadoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <TicketForm ticketId={id} />
}
