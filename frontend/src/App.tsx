import { useEffect, useState } from 'react'
import axios from 'axios'
import type { Spesa, Categoria } from './types'
import './App.css'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import 'bootstrap/dist/css/bootstrap.min.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

function App() {
  const [spese, setSpese] = useState<Spesa[]>([])
  const [categorie, setCategorie] = useState<Categoria[]>([])
  const [filtroMese, setFiltroMese] = useState(new Date().toISOString().slice(0, 7));
  const [mostraNuovaCat, setMostraNuovaCat] = useState(false); // Per mostrare/nascondere il campo
  const [nomeNuovaCat, setNomeNuovaCat] = useState('');
  const [nuovaSpesa, setNuovaSpesa] = useState({
    data: new Date().toISOString().split('T')[0],
    descrizione: '',
    importo: '',
    categoria: ''
  })

  const fetchData = async () => {
    try {
      const [resSpese, resCat] = await Promise.all([
        axios.get('http://127.0.0.1:8000/api/spese/'),
        axios.get('http://127.0.0.1:8000/api/categorie/')
      ])
      setSpese(resSpese.data)
      setCategorie(resCat.data)
    } catch (err) { console.error(err) }
  }

  useEffect(() => { fetchData() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axios.post('http://127.0.0.1:8000/api/spese/', nuovaSpesa)
      setNuovaSpesa({ ...nuovaSpesa, descrizione: '', importo: '' })
      fetchData()
    } catch (err) { alert("Errore nell'inserimento") }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm("Eliminare questa spesa?")) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/spese/${id}/`)
        fetchData()
      } catch (error) { alert("Errore nella cancellazione") }
    }
  }

  // Calcoli logici
  const totaleGenerale = spese.reduce((acc, s) => acc + parseFloat(s.importo), 0);
  const meseCorrente = new Date().toISOString().slice(0, 7)
  const totaleMensile = spese
    .filter(s => s.data.startsWith(meseCorrente))
    .reduce((acc, s) => acc + parseFloat(s.importo), 0);

  const datiGrafico = Object.entries(
    spese.reduce((acc: any, s) => {
      acc[s.categoria_nome] = (acc[s.categoria_nome] || 0) + parseFloat(s.importo);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  // 2. La funzione per aggiungere la categoria (corretta)
  const addCategory = async () => {
    if (!nomeNuovaCat.trim()) return;
    try {
      // Inviamo un oggetto con il campo 'nome' come richiesto dal backend Django
      await axios.post('http://127.0.0.1:8000/api/categorie/', { nome: nomeNuovaCat });
      setNomeNuovaCat('');
      setMostraNuovaCat(false);
      fetchData(); // Ricarica la lista delle categorie per aggiornare la tendina
    } catch (err) {
      alert("Errore nell'inserimento della categoria");
    }
  };

  const speseFiltrate = spese.filter(s => s.data.startsWith(filtroMese));

  return (
    <div className="container-fluid py-4 bg-light min-vh-100">
      <header className="row mb-4">
        <div className="col">
          <h1 className="display-5 fw-bold text-primary">💰 MyExpenses Dashboard</h1>
        </div>
      </header>

      <div className="row g-4">
        {/* COLONNA SINISTRA: STATISTICHE */}
        <div className="col-md-2">
          <div className="card shadow-sm border-0 mb-3 text-center p-3">
            <h6 className="text-muted">Totale Storico</h6>
            <h4 className="fw-bold">{totaleGenerale.toFixed(2)} €</h4>
          </div>
          <div className="card shadow-sm border-0 text-center p-3 bg-primary text-white">
            <h6>Mese Corrente</h6>
            <h4 className="fw-bold">{totaleMensile.toFixed(2)} €</h4>
          </div>
        </div>

        {/* COLONNA CENTRALE: GESTIONE SPESE */}
        <div className="col-md-7">
          <div className="card shadow-sm border-0 p-4 mb-4">
            <h4 className="mb-3">Aggiungi Nuova Spesa</h4>
            <form onSubmit={handleSubmit} className="row g-2">
              <div className="col-md-3">
                <input className="form-control" type="date" value={nuovaSpesa.data} onChange={e => setNuovaSpesa({ ...nuovaSpesa, data: e.target.value })} required />
              </div>
              <div className="col-md-4">
                <input className="form-control" type="text" placeholder="Descrizione" value={nuovaSpesa.descrizione} onChange={e => setNuovaSpesa({ ...nuovaSpesa, descrizione: e.target.value })} required />
              </div>
              <div className="col-md-2">
                <input className="form-control" type="number" step="0.01" placeholder="€" value={nuovaSpesa.importo} onChange={e => setNuovaSpesa({ ...nuovaSpesa, importo: e.target.value })} required />
              </div>
              <div className="col-md-3">
                <div className="input-group">
                  <select
                    className="form-select"
                    value={nuovaSpesa.categoria}
                    onChange={e => setNuovaSpesa({ ...nuovaSpesa, categoria: e.target.value })}
                    required
                  >
                    <option value="">Categoria...</option>
                    {categorie.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostraNuovaCat(!mostraNuovaCat)}
                  >
                    +
                  </button>
                </div>
              </div>
              {mostraNuovaCat && (
                <div className="col-12 mt-2">
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Nome nuova categoria..."
                      value={nomeNuovaCat}
                      onChange={(e) => setNomeNuovaCat(e.target.value)}
                    />
                    <button className="btn btn-primary btn-sm" type="button" onClick={addCategory}>
                      Aggiungi
                    </button>
                  </div>
                </div>
              )}
              <div className="col-12">
                <button type="submit" className="btn btn-success w-100 fw-bold">Salva Spesa</button>
              </div>
            </form>
          </div>

          <div className="card shadow-sm border-0 overflow-hidden">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Elenco Movimenti</h5>
              <div className="d-flex align-items-center gap-2">
                <label className="text-muted small">Filtra mese:</label>
                <input
                  type="month"
                  className="form-control form-control-sm"
                  value={filtroMese}
                  onChange={(e) => setFiltroMese(e.target.value)}
                  style={{ width: 'auto' }}
                />
              </div>
            </div>
            <table className="table table-hover mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Data</th>
                  <th>Descrizione</th>
                  <th>Categoria</th>
                  <th>Importo</th>
                  <th>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {speseFiltrate.map(s => (
                  <tr key={s.id}>
                    <td>{s.data}</td>
                    <td>{s.descrizione}</td>
                    <td><span className="badge bg-info text-dark">{s.categoria_nome}</span></td>
                    <td className="fw-bold text-danger">{parseFloat(s.importo).toFixed(2)} €</td>
                    <td>
                      <button onClick={() => handleDelete(s.id)} className="btn btn-outline-danger btn-sm">Elimina</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* COLONNA DESTRA: GRAFICO */}
        <div className="col-md-3">
          <div className="card shadow-sm border-0 p-3 h-100">
            <h5 className="text-center mb-4">Distribuzione Spese</h5>
            <div style={{ width: '100%', height: '300px' }}>
              {datiGrafico.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={datiGrafico}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {datiGrafico.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted mt-5">Nessun dato disponibile</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;