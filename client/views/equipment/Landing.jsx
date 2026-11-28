import React, { useState } from 'react';
import Pref from '/public/pref.js';

import EquipForm from '/client/components/forms/Equip/EquipForm';
import NumStatBox from '/client/components/charts/Dash/NumStatBox';
import EqTimeReport from './EqTimeReport';

import { FilterSelect } from '/client/components/smallUi/ToolBarTools';
import Tabs from '/client/components/smallUi/Tabs/Tabs';

import CalWrap from './calendar/CalWrap';

const Landing = ({ equipData, maintainData, issues, app, brancheS, user, liveUsers })=> {
  
  const [ brKey, brKeySet ] = useState(brancheS.find(b=> b.branch === user.defaultOverview)?.brKey || null);
  
  const handleEqBr = (val)=> {
  	brKeySet(val === 'false' ? null : val === '0undefined' ? false : val);
  };
  
  const ts = liveUsers.map( u => { return u?.engaged?.tTask || null }, []);
  
  return(
    <div>
      <div className='wide rowWrap'>
        <span className='rowWrap'>
          
          <NumStatBox
            number={equipData.filter( e => e.online && !e.hibernate ).length}
            name='Online'
            borderColour="var(--nephritis)"
            fontSize='24px'
          />
          <NumStatBox
            number={equipData.filter( e => !e.online && !e.hibernate ).length}
            name='Offline'
            borderColour="oklab(0.36 -0.01 -0.04 / 0.7)"
            fontSize='24px'
          />
          <NumStatBox
            number={equipData.filter( e => e.hibernate ).length}
            name={Pref.eqhib}
            borderColour="var(--asbestos)"
            fontSize='24px'
          />
          <NumStatBox
            number={issues || 0}
            name={`WIP ${Pref.eqissue}`}
            borderColour="var(--carrot)"
            fontSize='24px'
          />
        </span>
        
        <span className='flexSpace' />
        
        <span className='rowWrap gapsC'>
          <EqTimeReport />
          
          <EquipForm
            id={false}
            lgIcon={true}
            rootURL={app.instruct}
            brancheS={brancheS} 
          />
        </span>
      </div>
      
      <div className='slotGrid gapminR'>
		  	<FilterSelect
	        unqID='fltrEQbranch'
	        title={`Filter by ${Pref.branch}`}
	        selectList={[['0undefined','Unassigned'],...brancheS.map( (br)=>[br.brKey, br.branch])]}
	        selectState={brKey}
	        falsey={`All ${Pref.branches}`}
	        changeFunc={(v)=>handleEqBr(v.target.value)}
	        icon='fas fa-code-branch'
	        extraClass='minWfit'
	        wrapClass='rightSlot'
	      />
      
        <Tabs
          tabs={[
            <span><i className='fa-solid fa-power-off fa-fw gapR'></i>Status</span>,
            <span><i className='fa-regular fa-calendar-days fa-fw gapR'></i>Calendar</span>
          ]}
          wide={false}
          stick={false}
          hold={true}
          sessionTab='equipExLandTabs'
          tabcss='leftSlot'
          bodycss='autoSlot'>
        
          <div className='autoGrid cardify twoDfill uspace vmarginhalf' style={{gridAutoFlow:'dense'}}>
            {[...brancheS,{brKey: false,common: 'Facility',branch: 'Facility'}].map( (br, ix)=> {
              const eqs = equipData.filter(e => e.branchKey === br.brKey && !e.nullify);
              if(eqs.length > 0) {
                return(
                  <EqLandingCard
                    key={ix}
                    br={br}
                    lv={ts.includes(br.branch)}
                    eqs={eqs}
                    size={Math.max(1, Math.min(3, Math.abs(( eqs.length / equipData.length ) * 10 )))}
                  />
                );
              }else{null}
            })}
          </div>
        
          <CalWrap brKey={brKey} />
        
        </Tabs>
      
      </div>

    </div>
  );
};

export default Landing;

const EqLandingCard = ({ br, lv, eqs, size })=> {

  const ic = {
    onn : 'fa-solid fa-circle fa-fw greenT gapR',
    off : 'fa-solid fa-circle-minus fa-fw yellowT gapR',
    dis : 'fa-solid fa-circle-xmark fa-fw redT gapR',
    flt : 'fa-solid fa-triangle-exclamation fa-fw orangeT gapL',
    wrk : 'fa-regular fa-square-check fa-fw wetasphaltT gapL',
    eng : 'fa-solid fa-person-running fa-fw whiteT margin5'
  };
  const csty = {
    backgroundColor: 'var(--nephritis)',
    borderRadius: '50%',
    marginLeft: '5px',
    minHeight: '24px'
  };
  
  return(
    <div className='max400' style={{gridRow: 'span ' + size}}>
      <span>
        <h4 className='cap bottomLine comfort centre'>
          {br.common}
          <span title='Active' style={csty} className='smaller beside'>{lv && <n-fa0><i className={ic.eng}></i></n-fa0>}</span>
          </h4>
      </span>
      <dl className='cap flexSpace colNoWrap gapminR overscroll'>
        {eqs.map( (eq, i)=>(
          <dd key={i} className='beside nomargin'>
            { eq.hibernate ? <span title='Disconnected'><i className={ic.dis}></i></span> :
              eq.online ? <span title='Online'><i className={ic.onn}></i></span> : 
              <span title='Offline'><i className={ic.off}></i></span>
            }
            <button 
              className='line15x cap med leftText textAction flexSpace' 
              onClick={()=>FlowRouter.go("/equipment/" + eq.alias)}
            >{eq.alias}</button>
            {eq.fault ? 
              <span title='WIP Issues'><i className={ic.flt}></i></span> : 
              <span title='Good Working Order'><i className={ic.wrk}></i></span>
            }
          </dd>
        ))}
      </dl>
    </div>
  );
};