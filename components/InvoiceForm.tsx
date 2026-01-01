
import React, { useState } from 'react';
import { Invoice, InvoiceType, InvoiceItem } from '../types';
import { Trash2Icon, PlusIcon, SaveIcon, XIcon } from 'lucide-react';

interface Props {
  initialData: Invoice;
  onSave: (invoice: Invoice) => void;
  onCancel: () => void;
}

const InvoiceForm: React.FC<Props> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Invoice>(initialData);

  const handleChange = (path: string, value: any) => {
    const keys = path.split('.');
    setFormData(prev => {
      const newData = { ...prev };
      let current: any = newData;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      code: '',
      description: '',
      quantity: 1,
      unit: 'STÜCK',
      price: 0
    };
    setFormData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (id: string) => {
    setFormData(prev => ({ ...prev, items: prev.items.filter(i => i.id !== id) }));
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(i => i.id === id ? { ...i, [field]: value } : i)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-xl border shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Rechnungstyp</label>
          <select 
            value={formData.type}
            onChange={(e) => handleChange('type', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value={InvoiceType.VEHICLE}>Fahrzeug-Rechnung</option>
            <option value={InvoiceType.SERVICE}>Werkstatt-Rechnung</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Rechnungsnummer</label>
          <input 
            type="text" 
            value={formData.invoiceNumber}
            onChange={(e) => handleChange('invoiceNumber', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Datum</label>
          <input 
            type="text" 
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t">
        <div>
          <h3 className="text-md font-bold mb-4 text-gray-800 border-b pb-2">Kunde</h3>
          <div className="space-y-4">
            <input 
              placeholder="Anrede (z.B. Frau, Herr, Firma)"
              value={formData.customer.salutation}
              onChange={(e) => handleChange('customer.salutation', e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="Name / Firma"
              value={formData.customer.name}
              onChange={(e) => handleChange('customer.name', e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="Straße, Hausnummer"
              value={formData.customer.street}
              onChange={(e) => handleChange('customer.street', e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="PLZ, Ort"
              value={formData.customer.zipCity}
              onChange={(e) => handleChange('customer.zipCity', e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>
        </div>

        <div>
          <h3 className="text-md font-bold mb-4 text-gray-800 border-b pb-2">Fahrzeug</h3>
          <div className="grid grid-cols-2 gap-4">
            <input 
              placeholder="Marke"
              value={formData.vehicle.make}
              onChange={(e) => handleChange('vehicle.make', e.target.value)}
              className="px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="Modell"
              value={formData.vehicle.model}
              onChange={(e) => handleChange('vehicle.model', e.target.value)}
              className="px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="FIN / Fahrgestellnr."
              value={formData.vehicle.vin}
              onChange={(e) => handleChange('vehicle.vin', e.target.value)}
              className="col-span-2 px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="Kennzeichen"
              value={formData.vehicle.licensePlate}
              onChange={(e) => handleChange('vehicle.licensePlate', e.target.value)}
              className="px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="KM-Stand"
              value={formData.vehicle.mileage}
              onChange={(e) => handleChange('vehicle.mileage', e.target.value)}
              className="px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="Leistung KW"
              value={formData.vehicle.powerKW}
              onChange={(e) => handleChange('vehicle.powerKW', e.target.value)}
              className="px-4 py-2 border rounded-lg"
            />
            <input 
              placeholder="Hubraum"
              value={formData.vehicle.engineCapacity}
              onChange={(e) => handleChange('vehicle.engineCapacity', e.target.value)}
              className="px-4 py-2 border rounded-lg"
            />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t">
        <h3 className="text-md font-bold mb-4 text-gray-800 border-b pb-2">Positionen</h3>
        <div className="space-y-4">
          {formData.items.map((item, idx) => (
            <div key={item.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-400">Position #{idx + 1}</span>
                <button 
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2Icon size={18} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <input 
                  placeholder="Art.Nr"
                  value={item.code}
                  onChange={(e) => handleItemChange(item.id, 'code', e.target.value)}
                  className="px-3 py-2 border rounded"
                />
                <textarea 
                  placeholder="Bezeichnung"
                  value={item.description}
                  onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                  className="md:col-span-2 px-3 py-2 border rounded min-h-[40px]"
                />
                <input 
                  type="number"
                  placeholder="Menge"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                  className="px-3 py-2 border rounded"
                />
                <input 
                  placeholder="Einheit"
                  value={item.unit}
                  onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                  className="px-3 py-2 border rounded"
                />
                <input 
                  type="number"
                  step="0.01"
                  placeholder="Einzelpreis"
                  value={item.price}
                  onChange={(e) => handleItemChange(item.id, 'price', parseFloat(e.target.value) || 0)}
                  className="px-3 py-2 border rounded"
                />
              </div>
            </div>
          ))}
          <button 
            type="button"
            onClick={addItem}
            className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:bg-gray-50 hover:border-gray-400 flex items-center justify-center gap-2 transition-all"
          >
            <PlusIcon size={18} /> Position hinzufügen
          </button>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-8 border-t">
        <button 
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-2"
        >
          <XIcon size={18} /> Abbrechen
        </button>
        <button 
          type="submit"
          className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg shadow-blue-200"
        >
          <SaveIcon size={18} /> Speichern
        </button>
      </div>
    </form>
  );
};

export default InvoiceForm;
