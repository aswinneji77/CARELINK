// One request: tracker, details, helper contact, helper actions, payment, report
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useFetch from '../services/useFetch';
import RequestTracker from '../components/RequestTracker';
import StatusBadge from '../components/StatusBadge';
import State from '../components/State';

const NEXT = {
  ACCEPTED: ['ON_THE_WAY', 'I am on the way'],
  ON_THE_WAY: ['IN_PROGRESS', 'Start assistance'],
  IN_PROGRESS: ['COMPLETED', 'Mark as completed'],
};

export default function RequestDetails() {
  const { id } = useParams();
  const { role } = useAuth();
  const { data, loading, error, reload } = useFetch(`/assistance/${id}`, 10000);
  const [msg, setMsg] = useState(null);
  const [cost, setCost] = useState('');
  const [finalAmount, setFinalAmount] = useState('');
  const [pay, setPay] = useState({ payer: role === 'family' ? 'family' : 'elderly', paymentMethod: 'upi' });
  const [report, setReport] = useState(null);

  const act = async (fn) => {
    setMsg(null);
    try { const res = await fn(); setMsg({ type: 'ok', text: res.data.message }); reload(); }
    catch (e) { setMsg({ type: 'danger', text: errMsg(e) }); }
  };

  const sendReport = async (e) => {
    e.preventDefault();
    await act(async () => { const r = await api.post('/assistance/reports', { ...report, requestId: id }); setReport(null); return r; });
  };

  return (
    <State loading={loading} error={error}>
      {data && (() => {
        const { request: r, tracking, payment, access } = data;
        const next = NEXT[r.status];
        const isHelper = role === 'volunteer' || role === 'provider';
        const volunteerBlocked = role === 'volunteer' && next && next[0] === 'COMPLETED' && r.serviceProviderId;
        const elder = r.userId || {};

        return (
          <>
            <div className="d-flex justify-content-between flex-wrap gap-2 align-items-center mb-3">
              <h2 className="mb-0">{r.category}</h2>
              <StatusBadge status={r.status} />
            </div>

            {msg && <div className={`notice ${msg.type === 'ok' ? 'notice-ok' : 'notice-danger'} mb-3`} role="alert">{msg.text}</div>}
            {r.medicalWarning && <div className="notice notice-danger mb-3"><strong>If this is a medical or life-threatening emergency, call 112 (ambulance: 108).</strong> CARELINK is not an emergency service.</div>}

            <div className="row g-3">
              <div className="col-md-5">
                <div className="panel">
                  <h5 className="mb-3">Request tracker</h5>
                  <RequestTracker request={r} />
                  <small className="text-muted">Shows the status of the request. Live GPS tracking is not part of this version.</small>
                </div>
              </div>

              <div className="col-md-7">
                <div className="panel">
                  <h5>Details</h5>
                  <p className="mb-1"><strong>Problem:</strong> {r.description}</p>
                  <p className="mb-1"><strong>Type of help:</strong> {r.category}{r.aiCategory && r.aiCategory !== r.category ? ` (AI suggested ${r.aiCategory})` : ''}</p>
                  <p className="mb-1"><strong>Recommended:</strong> {r.recommendedServices.join(', ')}</p>
                  <p className="mb-1"><strong>For:</strong> {elder.name}{elder.age ? `, ${elder.age} yrs` : ''}{elder.phone ? ` · ${elder.phone}` : ''}</p>
                  {r.location && r.location.address && <p className="mb-1"><strong>Location:</strong> {r.location.address}</p>}
                  <p className="mb-0 text-muted">Created {new Date(r.createdAt).toLocaleString()}</p>
                </div>

                {(r.volunteerId || r.serviceProviderId) && (
                  <div className="panel">
                    <h5>Your helper</h5>
                    {r.volunteerId && (
                      <div className="helper-row">
                        <div><strong>{r.volunteerId.name}</strong><div className="text-muted">Volunteer · {r.volunteerId.serviceArea}</div></div>
                        <a className="btn btn-teal" href={`tel:${r.volunteerId.phone}`}>Call {r.volunteerId.phone}</a>
                      </div>
                    )}
                    {r.serviceProviderId && (
                      <div className="helper-row">
                        <div><strong>{r.serviceProviderId.businessName}</strong><div className="text-muted">{r.serviceProviderId.serviceType}{r.estimatedCost ? ` · Estimated cost Rs. ${r.estimatedCost}` : ''}</div></div>
                        <a className="btn btn-teal" href={`tel:${r.serviceProviderId.phone}`}>Call {r.serviceProviderId.phone}</a>
                      </div>
                    )}
                  </div>
                )}

                {/* Helper: accept / reject */}
                {isHelper && access.canRespond && (
                  <div className="panel">
                    <h5>New request for you</h5>
                    {role === 'provider' && (
                      <>
                        <label className="form-label" htmlFor="cost">Estimated service cost (Rs.)</label>
                        <input id="cost" type="number" min="1" className="form-control mb-2" value={cost} onChange={(e) => setCost(e.target.value)} />
                        <small className="text-muted d-block mb-2">Payment is made by the elderly person, family or a sponsor only after the service is completed.</small>
                      </>
                    )}
                    <div className="d-flex gap-2">
                      <button className="btn btn-teal btn-lg" onClick={() => act(() => api.post(`/assistance/${id}/accept`, { estimatedCost: cost }))}>Accept</button>
                      <button className="btn btn-outline-danger btn-lg" onClick={() => act(() => api.post(`/assistance/${id}/reject`))}>Decline</button>
                    </div>
                  </div>
                )}

                {/* Helper: update status */}
                {isHelper && access.isAssigned && next && !volunteerBlocked && (
                  <div className="panel">
                    <h5>Update status</h5>
                    {role === 'provider' && next[0] === 'COMPLETED' && (
                      <>
                        <label className="form-label" htmlFor="final">Final amount (Rs.) - leave empty to keep the estimate</label>
                        <input id="final" type="number" min="1" className="form-control mb-2" value={finalAmount} onChange={(e) => setFinalAmount(e.target.value)} />
                      </>
                    )}
                    <button className="btn btn-primary btn-lg" onClick={() => act(() => api.put(`/assistance/${id}/status`, { status: next[0], finalAmount }))}>{next[1]}</button>
                  </div>
                )}
                {volunteerBlocked && <div className="notice mb-3">The professional provider will mark the service as completed.</div>}

                {/* Elder / family / assigned volunteer actions */}
                {(access.canEscalate || access.canRetry) && (
                  <div className="panel">
                    {access.canEscalate && (
                      <>
                        <h5>Need a professional?</h5>
                        <p>Notify nearby verified professionals. They will confirm an estimated cost first, and payment is only after the service.</p>
                        <button className="btn btn-primary" onClick={() => act(() => api.post(`/assistance/${id}/escalate`))}>Find a professional provider</button>
                      </>
                    )}
                    {access.canRetry && (
                      <>
                        <h5>Still waiting for a helper</h5>
                        <button className="btn btn-primary" onClick={() => act(() => api.post(`/assistance/${id}/retry`))}>Search again</button>
                      </>
                    )}
                  </div>
                )}

                {/* Payment */}
                {payment && (
                  <div className="panel">
                    <h5>Payment</h5>
                    <p className="mb-1">Amount: <strong>Rs. {payment.amount}</strong></p>
                    <p className="mb-2">Status: <strong>{payment.paymentStatus === 'NOT_DUE' ? 'Not due yet. Payment is requested after the service is completed.' : payment.paymentStatus === 'DUE' ? 'Payment due' : 'Paid'}</strong>
                      {payment.paymentStatus === 'PAID' && <> · {payment.paymentMethod} · Ref {payment.transactionId}</>}</p>
                    {['elderly', 'family'].includes(role) && payment.paymentStatus === 'DUE' && (
                      <div className="row g-2">
                        <div className="col-6">
                          <label className="form-label" htmlFor="payer">Paid by</label>
                          <select id="payer" className="form-select" value={pay.payer} onChange={(e) => setPay({ ...pay, payer: e.target.value })}>
                            <option value="elderly">Elderly person</option><option value="family">Family member</option><option value="sponsor">Sponsor / community fund</option>
                          </select>
                        </div>
                        <div className="col-6">
                          <label className="form-label" htmlFor="method">Method</label>
                          <select id="method" className="form-select" value={pay.paymentMethod} onChange={(e) => setPay({ ...pay, paymentMethod: e.target.value })}>
                            <option value="upi">UPI</option><option value="card">Card</option><option value="cash">Cash</option><option value="sponsor_fund">Sponsor fund</option>
                          </select>
                        </div>
                        <div className="col-12">
                          <button className="btn btn-teal btn-lg" onClick={() => act(() => api.post(`/assistance/${id}/pay`, pay))}>Pay now (demo payment)</button>
                          <small className="d-block text-muted mt-1">Demo only - no real money is charged.</small>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="panel">
                  <h5>History</h5>
                  {tracking.map((t) => (
                    <div key={t._id} className="helper-row">
                      <span>{t.note}</span><small className="text-muted">{new Date(t.createdAt).toLocaleString()}</small>
                    </div>
                  ))}
                </div>

                {role !== 'admin' && (
                  <div className="panel">
                    {!report ? (
                      <button className="btn btn-link p-0" onClick={() => setReport({ subject: '', message: '' })}>Report a problem with this request</button>
                    ) : (
                      <form onSubmit={sendReport}>
                        <h5>Report a problem</h5>
                        <input className="form-control mb-2" placeholder="Subject" value={report.subject} onChange={(e) => setReport({ ...report, subject: e.target.value })} />
                        <textarea className="form-control mb-2" rows={3} placeholder="What went wrong?" value={report.message} onChange={(e) => setReport({ ...report, message: e.target.value })} />
                        <button className="btn btn-primary me-2">Send to admin</button>
                        <button type="button" className="btn btn-outline-primary" onClick={() => setReport(null)}>Cancel</button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        );
      })()}
    </State>
  );
}
