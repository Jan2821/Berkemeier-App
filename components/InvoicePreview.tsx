
import React from 'react';
import { Invoice, InvoiceType } from '../types';

interface Props {
  invoice: Invoice;
}

const InvoicePreview: React.FC<Props> = ({ invoice }) => {
  const subtotal = invoice.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const vat = subtotal * (invoice.vatRate / 100);
  const total = subtotal + vat;

  return (
    <div className="bg-white p-[1.5cm] w-[21cm] min-h-[29.7cm] flex flex-col text-[11px] leading-tight text-black print:p-0 print:m-0 print:w-full" id="printable-invoice">
      {/* Header Section */}
      <div className="flex justify-between items-start mb-10">
        <div className="w-1/2">
           <div className="mb-2">
              <span className="text-4xl font-black italic tracking-tighter leading-none">Berkemeier</span>
              <div className="text-[10px] font-bold tracking-[0.3em] -mt-1 ml-1 text-gray-700">AUTO ERFAHREN</div>
           </div>
        </div>
        <div className="flex items-start gap-6">
           <div className="flex flex-col items-center">
             <div className="w-12 h-12 border-[1.5px] border-black rounded-full flex items-center justify-center relative">
               <div className="w-10 h-[1.5px] bg-black rotate-0 absolute"></div>
               <div className="w-6 h-6 border-[1.5px] border-black rounded-full"></div>
               <span className="font-bold text-[10px] absolute -bottom-1 bg-white px-1">OPEL</span>
             </div>
             <span className="text-[7px] mt-1 font-bold italic">Wir leben Autos.</span>
           </div>
           <div className="flex flex-col items-center">
             <div className="w-12 h-12 border-[1.5px] border-black rounded-full flex flex-col items-center justify-center leading-none">
               <span className="font-bold text-base">W</span>
             </div>
             <span className="text-[8px] mt-1 font-bold tracking-widest">SERVICE</span>
           </div>
        </div>
      </div>

      {/* Addresses and Document Info */}
      <div className="flex justify-between mb-8">
        <div className="w-[55%]">
           <div className="text-[8px] mb-6 underline decoration-gray-300 underline-offset-2">
             Berkemeier GmbH · Ibbenbürener Str. 19-23 · 48369 Saerbeck
           </div>
           <div className="text-[12px] space-y-0.5 ml-2">
             <div>{invoice.customer.salutation}</div>
             <div className="font-bold">{invoice.customer.name}</div>
             <div>{invoice.customer.street}</div>
             <div className="pt-3">{invoice.customer.zipCity}</div>
           </div>
        </div>
        <div className="w-[40%] text-[11px]">
           <h1 className="text-xl font-bold mb-4 uppercase tracking-tight">
             {invoice.type === InvoiceType.VEHICLE ? 'Fahrzeug - Rechnung' : 'Rechnung'}
           </h1>
           <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
             <div className="text-gray-600">Rechnungs-Nr.:</div>
             <div className="font-bold">{invoice.invoiceNumber}</div>
             <div className="text-gray-600">Datum:</div>
             <div>{invoice.date}</div>
             <div className="text-gray-600">Kunden-Nr.:</div>
             <div>{invoice.customerNumber}</div>
             <div className="text-gray-600">Leistungsdatum:</div>
             <div>{invoice.deliveryDate}</div>
             <div className="text-gray-600">Ansprechpartner:</div>
             <div>{invoice.salesperson}</div>
             <div className="text-gray-600">Seite:</div>
             <div>1 von 1</div>
           </div>
        </div>
      </div>

      {/* Vehicle Info Box */}
      <div className={`border-t border-b border-black py-2 mb-6 grid grid-cols-4 gap-4 text-[10px] ${invoice.type === InvoiceType.VEHICLE ? 'bg-gray-50' : ''}`}>
        <div>
           <div className="font-bold text-gray-500 uppercase text-[8px]">Fabrikat / Modell</div>
           <div className="font-medium">{invoice.vehicle.make} {invoice.vehicle.model}</div>
           <div className="font-bold text-gray-500 uppercase text-[8px] mt-2">Kennzeichen</div>
           <div className="font-medium">{invoice.vehicle.licensePlate}</div>
        </div>
        <div>
           <div className="font-bold text-gray-500 uppercase text-[8px]">Fahrgestellnr. (FIN)</div>
           <div className="font-medium">{invoice.vehicle.vin}</div>
           <div className="font-bold text-gray-500 uppercase text-[8px] mt-2">KM-Stand</div>
           <div className="font-medium">{invoice.vehicle.mileage} km</div>
        </div>
        <div>
           <div className="font-bold text-gray-500 uppercase text-[8px]">Erstzulassung</div>
           <div className="font-medium">{invoice.vehicle.firstRegistration}</div>
           <div className="font-bold text-gray-500 uppercase text-[8px] mt-2">Leistung</div>
           <div className="font-medium">{invoice.vehicle.powerKW} KW ({invoice.vehicle.powerPS} PS)</div>
        </div>
        <div>
           <div className="font-bold text-gray-500 uppercase text-[8px]">Hubraum</div>
           <div className="font-medium">{invoice.vehicle.engineCapacity} ccm</div>
           <div className="font-bold text-gray-500 uppercase text-[8px] mt-2">HU / AU</div>
           <div className="font-medium">{invoice.vehicle.nextHU || '---'}</div>
        </div>
      </div>

      {/* Items Table */}
      <div className="flex-1">
        <table className="w-full text-left table-fixed">
          <thead>
            <tr className="border-b-[1.5px] border-black text-[10px] uppercase font-bold">
              <th className="py-1.5 w-[15%]">Position / Art.</th>
              <th className="py-1.5 w-[45%]">Bezeichnung</th>
              <th className="py-1.5 w-[10%] text-right">Menge</th>
              <th className="py-1.5 w-[15%] text-right">Einzelpreis</th>
              <th className="py-1.5 w-[15%] text-right">Gesamt EUR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {invoice.items.map((item) => (
              <tr key={item.id} className="align-top border-b border-gray-50">
                <td className="py-3 pr-2 font-mono text-[10px]">{item.code}</td>
                <td className="py-3">
                  <div className="font-bold text-[11px] mb-1">{item.description.split('\n')[0]}</div>
                  <div className="text-[10px] text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {item.description.split('\n').slice(1).join('\n')}
                  </div>
                </td>
                <td className="py-3 text-right">
                   {item.quantity.toLocaleString('de-DE', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-3 text-right">
                  {item.price.toLocaleString('de-DE', { minimumFractionDigits: 2 })}
                </td>
                <td className="py-3 text-right font-bold">
                  {(item.price * item.quantity).toLocaleString('de-DE', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals Section */}
        <div className="mt-8 flex justify-end">
          <div className="w-80 space-y-1.5 text-[11px]">
            <div className="flex justify-between border-t border-black pt-2">
              <span>Nettobetrag</span>
              <span>{subtotal.toLocaleString('de-DE', { minimumFractionDigits: 2, style: 'currency', currency: 'EUR' })}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>zzgl. {invoice.vatRate}% MwSt.</span>
              <span>{vat.toLocaleString('de-DE', { minimumFractionDigits: 2, style: 'currency', currency: 'EUR' })}</span>
            </div>
            <div className="flex justify-between text-[14px] font-bold border-t-[1.5px] border-black pt-1">
              <span>RECHNUNGSBETRAG</span>
              <span>{total.toLocaleString('de-DE', { minimumFractionDigits: 2, style: 'currency', currency: 'EUR' })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Legal Info */}
      <div className="mt-10 border-t border-gray-200 pt-4">
        <div className="grid grid-cols-2 gap-10">
          <div className="space-y-3">
            <div className="font-bold text-[10px] uppercase underline">Zahlungsinformationen</div>
            <p className="text-[10px] leading-relaxed">
              Zahlungsbedingung: <span className="font-bold">{invoice.paymentTerms}</span>.<br/>
              Bitte geben Sie bei der Überweisung die Rechnungsnummer <span className="font-bold">{invoice.invoiceNumber}</span> und Ihre Kundennummer <span className="font-bold">{invoice.customerNumber}</span> an.
            </p>
            {invoice.type === InvoiceType.SERVICE && (
              <p className="bg-yellow-50 p-2 border border-yellow-200 text-[9px] italic">
                Hinweis: Bitte prüfen Sie nach ca. 50 km Fahrt den festen Sitz der Radschrauben / Radmuttern!
              </p>
            )}
          </div>
          <div className="text-[9px] text-gray-500 space-y-2">
             <p>Wir danken für Ihren Auftrag und das uns entgegengebrachte Vertrauen. Bei Fragen zu dieser Rechnung stehen wir Ihnen gerne zur Verfügung.</p>
             <p>Die gelieferte Ware bleibt bis zur vollständigen Bezahlung unser Eigentum. Gerichtsstand ist Steinfurt.</p>
          </div>
        </div>
      </div>

      {/* Corporate Footer */}
      <div className="mt-auto pt-6 border-t border-gray-300 text-[7.5px] leading-[1.2] grid grid-cols-6 gap-3 text-gray-600">
        <div>
          <span className="font-bold text-black">Hausanschrift</span><br/>
          Berkemeier GmbH<br/>
          Ibbenbürener Str. 19 - 23<br/>
          48369 Saerbeck<br/>
          Tel: (0 25 74) 87-0
        </div>
        <div>
          <span className="font-bold text-black">Geschäftsleitung</span><br/>
          Friedrich Berkemeier<br/>
          Günter Berkemeier<br/>
          Amtsgericht Steinfurt<br/>
          HRB-Nr. 5351
        </div>
        <div>
          <span className="font-bold text-black">Volksbank Saerbeck</span><br/>
          Konto-Nr. 10 019 100<br/>
          BLZ 400 693 62<br/>
          IBAN: DE91 4006 9362 0010 0191 00
        </div>
        <div>
          <span className="font-bold text-black">SSK Emsdetten</span><br/>
          Konto-Nr. 69 663<br/>
          BLZ 401 537 68<br/>
          IBAN: DE61 4015 3768 0000 0696 63
        </div>
        <div>
          <span className="font-bold text-black">KSK Steinfurt</span><br/>
          Konto-Nr. 75 000 927<br/>
          BLZ 403 510 60<br/>
          IBAN: DE49 4035 1060 0075 0009 27
        </div>
        <div>
          <span className="font-bold text-black">Kontakt</span><br/>
          USt.-IdNr. DE 125 499 077<br/>
          info@auto-berkemeier.de<br/>
          www.auto-berkemeier.de
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
